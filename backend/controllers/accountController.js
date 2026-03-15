const supabase = require('../config/supabaseClient');
const { v4: uuidv4 } = require('uuid');

const getBalance = async (req, res) => {
    try {
        const { data: user, error } = await supabase
            .from('users')
            .select('balance')
            .eq('id', req.user.id)
            .single();

        if (error) throw error;

        res.json({ balance: user.balance });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

const getStatement = async (req, res) => {
    try {
        const { data: transactions, error } = await supabase
            .from('transactions')
            .select(`
                id, amount, transaction_type, created_at,
                sender:sender_id(name),
                receiver:receiver_id(name)
            `)
            .or(`and(sender_id.eq.${req.user.id},transaction_type.eq.Debit),and(receiver_id.eq.${req.user.id},transaction_type.eq.Credit)`)
            .order('created_at', { ascending: false });

        if (error) throw error;

        const statement = transactions.map(t => {
            return {
                id: t.id,
                amount: t.amount,
                type: t.transaction_type,
                date: t.created_at,
                from: t.sender ? t.sender.name : 'Unknown',
                to: t.receiver ? t.receiver.name : 'Unknown'
            };
        });

        res.json(statement);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

const transfer = async (req, res) => {
    const { receiverId, amount } = req.body;
    const senderId = req.user.id;

    if (!receiverId || !amount || amount <= 0) {
        return res.status(400).json({ message: 'Invalid transfer details' });
    }

    if (senderId === receiverId) {
        return res.status(400).json({ message: 'Cannot transfer to yourself' });
    }

    try {
        // 1. Check sender balance
        const { data: sender, error: senderError } = await supabase
            .from('users')
            .select('balance, name')
            .eq('id', senderId)
            .single();

        if (senderError || !sender) return res.status(400).json({ message: 'Sender not found' });

        if (sender.balance < amount) {
            return res.status(400).json({ message: 'Insufficient balance' });
        }

        // 2. Check receiver exists
        const { data: receiver, error: receiverError } = await supabase
            .from('users')
            .select('balance, name')
            .eq('id', receiverId)
            .single();

        if (receiverError || !receiver) {
            return res.status(400).json({ message: 'Receiver not found' });
        }

        // 3. Sequential update (without RPC)
        const newSenderBalance = Number(sender.balance) - Number(amount);
        const newReceiverBalance = Number(receiver.balance) + Number(amount);

        const { error: updateSenderError } = await supabase
            .from('users')
            .update({ balance: newSenderBalance })
            .eq('id', senderId);

        if (updateSenderError) throw updateSenderError;

        const { error: updateReceiverError } = await supabase
            .from('users')
            .update({ balance: newReceiverBalance })
            .eq('id', receiverId);

        if (updateReceiverError) {
            // Rollback sender if possible
            await supabase.from('users').update({ balance: sender.balance }).eq('id', senderId);
            throw updateReceiverError;
        }

        // 4. Insert transaction records
        const txnId1 = uuidv4();
        const txnId2 = uuidv4();

        const { error: txnError } = await supabase
            .from('transactions')
            .insert([
                { id: txnId1, sender_id: senderId, receiver_id: receiverId, amount, transaction_type: 'Debit' },
                { id: txnId2, sender_id: senderId, receiver_id: receiverId, amount, transaction_type: 'Credit' }
            ]);

        if (txnError) {
            console.error("Error inserting transactions", txnError);
            // Even if this fails, balance was updated. In a real app we'd use a transaction.
        }

        res.json({ message: 'Transfer successful' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

const getUsers = async (req, res) => {
    try {
        // Find everyone except current user
        const { data: users, error } = await supabase
            .from('users')
            .select('id, name, email')
            .neq('id', req.user.id);

        if (error) throw error;

        res.json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
}

module.exports = { getBalance, getStatement, transfer, getUsers };
