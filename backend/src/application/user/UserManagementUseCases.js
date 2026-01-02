import bcrypt from 'bcryptjs';
import User from '../../domain/user/User.js';

export class ListUsersUseCase {
    constructor(userRepository) {
        this.userRepository = userRepository;
    }
    async execute() {
        return await this.userRepository.findAll();
    }
}

export class CreateUserUseCase {
    constructor(userRepository) {
        this.userRepository = userRepository;
    }
    async execute({ name, email, password, role }) {
        const exists = await this.userRepository.findByEmail(email);
        if (exists) throw new Error('User already exists');

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = new User(null, name, email, hashedPassword, role);
        return await this.userRepository.save(user); // Using save for creation
    }
}

export class UpdateUserUseCase {
    constructor(userRepository) {
        this.userRepository = userRepository;
    }
    async execute(id, { name, email, role, password, avatar }) {
        const user = await this.userRepository.findById(id);
        if (!user) throw new Error('User not found');

        const data = {};
        if (name) data.name = name;
        if (email) data.email = email;
        if (role) data.role = role;
        if (avatar) data.avatar = avatar;
        if (password) {
            const salt = await bcrypt.genSalt(10);
            data.password = await bcrypt.hash(password, salt);
        }

        return await this.userRepository.update(id, data);
    }
}

export class ToggleUserStatusUseCase {
    constructor(userRepository) {
        this.userRepository = userRepository;
    }
    async execute(id) {
        const user = await this.userRepository.findById(id);
        if (!user) throw new Error('User not found');

        return await this.userRepository.update(id, { active: !user.active });
    }
}
