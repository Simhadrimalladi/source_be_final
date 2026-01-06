import { Router } from 'express';
import { createEmployee, deleteEmployee, getEmployee, listEmployees, summary, toggleEmployeeStatus, updateEmployee } from '../controllers/employee.controller.js';
import { requireAuth } from '../middlewares/auth.js';
import { uploadSingleImage } from '../middlewares/upload.js';

const router = Router();

// everything below requires login
router.use(requireAuth);

router.get('/summary', summary);
router.get('/', listEmployees);
router.post('/', uploadSingleImage('profileImage'), createEmployee);
router.get('/:id', getEmployee);
router.put('/:id', uploadSingleImage('profileImage'), updateEmployee);
router.delete('/:id', deleteEmployee);
router.patch('/:id/toggle', toggleEmployeeStatus);

export default router;
