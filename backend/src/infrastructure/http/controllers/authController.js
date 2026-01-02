import LoginUseCase from '../../../application/user/LoginUseCase.js';
import RegisterUserUseCase from '../../../application/user/RegisterUserUseCase.js';
import PrismaUserRepository from '../../database/repositories/PrismaUserRepository.js';

const userRepository = new PrismaUserRepository();
const loginUseCase = new LoginUseCase(userRepository);
const registerUserUseCase = new RegisterUserUseCase(userRepository);

export const authUser = async (req, res) => {
    const { email, password } = req.body;
    try {
        const data = await loginUseCase.execute(email, password);
        res.json(data);
    } catch (error) {
        res.status(401).json({ message: error.message });
    }
};

export const registerUser = async (req, res) => {
    try {
        const data = await registerUserUseCase.execute(req.body);
        res.status(201).json(data);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
