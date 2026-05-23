import { Router } from 'express';
import {
  registerStudent,
  getAllStudents,
  updateStudent,
  deleteStudent,
  loginStudent,
  getStudentById, 
} from '../controllers/studentController';

const router = Router();

router.post('/login', loginStudent);
router.post('/register', registerStudent);
router.get('/students', getAllStudents);
router.get('/student/:id', getStudentById);  
router.put('/student/:id', updateStudent);
router.delete('/student/:id', deleteStudent);

export default router;
