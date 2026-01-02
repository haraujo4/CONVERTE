import { ManageOriginsUseCase, ManageTypesUseCase } from '../../../application/admin/AdminUseCases.js';
import PrismaAdminRepository from '../../database/repositories/PrismaAdminRepository.js';

const adminRepository = new PrismaAdminRepository();
const manageOriginsUseCase = new ManageOriginsUseCase(adminRepository);
const manageTypesUseCase = new ManageTypesUseCase(adminRepository);

const checkGestorRole = (req, res) => {
    if (req.user.role !== 'GESTOR') {
        res.status(403).json({ message: 'Acesso negado. Apenas gestores podem acessar.' });
        return false;
    }
    return true;
};

// Origins
export const getOrigins = async (req, res) => {
    try {
        const origins = await manageOriginsUseCase.list();
        res.json(origins);
    } catch (e) { res.status(500).json({ message: e.message }); }
};

export const createOrigin = async (req, res) => {
    try {
        if (!checkGestorRole(req, res)) return;
        const origin = await manageOriginsUseCase.create(req.body.name);
        res.status(201).json(origin);
    } catch (e) { res.status(400).json({ message: e.message }); }
};

export const updateOrigin = async (req, res) => {
    try {
        if (!checkGestorRole(req, res)) return;
        const origin = await manageOriginsUseCase.update(req.params.id, req.body.name);
        res.json(origin);
    } catch (e) { res.status(400).json({ message: e.message }); }
};

export const toggleOrigin = async (req, res) => {
    try {
        if (!checkGestorRole(req, res)) return;
        const origin = await manageOriginsUseCase.toggle(req.params.id);
        res.json(origin);
    } catch (e) { res.status(400).json({ message: e.message }); }
};

// Types
export const getTypes = async (req, res) => {
    try {
        const types = await manageTypesUseCase.list();
        res.json(types);
    } catch (e) { res.status(500).json({ message: e.message }); }
};

export const createType = async (req, res) => {
    try {
        if (!checkGestorRole(req, res)) return;
        const type = await manageTypesUseCase.create(req.body.name);
        res.status(201).json(type);
    } catch (e) { res.status(400).json({ message: e.message }); }
};

export const updateType = async (req, res) => {
    try {
        if (!checkGestorRole(req, res)) return;
        const type = await manageTypesUseCase.update(req.params.id, req.body.name);
        res.json(type);
    } catch (e) { res.status(400).json({ message: e.message }); }
};

export const toggleType = async (req, res) => {
    try {
        if (!checkGestorRole(req, res)) return;
        const type = await manageTypesUseCase.toggle(req.params.id);
        res.json(type);
    } catch (e) { res.status(400).json({ message: e.message }); }
};
