const supabase = require('../config/supabaseClient');
const bcrypt = require('bcryptjs');
const generateToken = require('../utils/generateToken');
const { v4: uuidv4 } = require('uuid');

const signup = async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ message: 'Please include all required fields' });
    }

    try {
        // 1. Check if user exists
        const { data: userExists, error: checkError } = await supabase
            .from('users')
            .select('*')
            .eq('email', email)
            .maybeSingle();

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // 2. Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newId = uuidv4();

        // 3. Insert into users table
        const { data: user, error } = await supabase
            .from('users')
            .insert([
                { id: newId, name, email, password: hashedPassword, balance: 10000 }
            ])
            .select()
            .single();

        if (error) {
            throw error;
        }

        // 4. Return JWT
        res.status(201).json({
            id: user.id,
            name: user.name,
            email: user.email,
            balance: user.balance,
            token: generateToken(user.id)
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message || 'Server Error' });
    }
};

const login = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Please include all required fields' });
    }

    try {
        const { data: user, error } = await supabase
            .from('users')
            .select('*')
            .eq('email', email)
            .maybeSingle();

        if (error || !user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        res.json({
            id: user.id,
            name: user.name,
            email: user.email,
            balance: user.balance,
            token: generateToken(user.id)
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = { signup, login };
