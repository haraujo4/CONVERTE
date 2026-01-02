import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../../domain/user/User.js';

export default class RegisterUserUseCase {
    constructor(userRepository) {
        this.userRepository = userRepository;
    }

    async execute({ name, email, password, role }) {
        const userExists = await this.userRepository.findByEmail(email);
        if (userExists) {
            throw new Error('User already exists');
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User(null, name, email, hashedPassword, role || 'USER');
        const createdUser = await this.userRepository.save(newUser);

        const token = jwt.sign(
            { id: createdUser.id, role: createdUser.role },
            process.env.JWT_SECRET,
            { expiresIn: '30d' }
        );

        return {
            id: createdUser.id,
            name: createdUser.name,
            email: createdUser.email,
            role: createdUser.role,
            token
        };
    }
}
