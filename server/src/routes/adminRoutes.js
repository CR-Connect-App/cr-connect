import express from 'express';
import {
  getAdminStats,
  getColleges,
  createCollege,
  updateCollege,
  deleteCollege,
  getBranches,
  createBranch,
  updateBranch,
  deleteBranch,
  getDivisions,
  createDivision,
  updateDivision,
  deleteDivision,
  assignRepresentative,
  removeRepresentative,
  getStudents,
  createStudent,
  bulkImportStudents,
  updateStudent,
  deleteStudent,
  resetStudentPassword,
  promoteSemester,
  getSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
} from '../controllers/adminController.js';
import { protect, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Guard all admin routes with SuperAdmin auth
router.use(protect, requireAdmin);

router.get('/stats', getAdminStats);

// Colleges
router.get('/colleges', getColleges);
router.post('/colleges', createCollege);
router.put('/colleges/:id', updateCollege);
router.delete('/colleges/:id', deleteCollege);

// Branches
router.get('/branches', getBranches);
router.post('/branches', createBranch);
router.put('/branches/:id', updateBranch);
router.delete('/branches/:id', deleteBranch);

// Divisions
router.get('/divisions', getDivisions);
router.post('/divisions', createDivision);
router.put('/divisions/:id', updateDivision);
router.delete('/divisions/:id', deleteDivision);

// Subjects
router.get('/subjects', getSubjects);
router.post('/subjects', createSubject);
router.put('/subjects/:id', updateSubject);
router.delete('/subjects/:id', deleteSubject);

// Representatives
router.post('/assign-rep', assignRepresentative);
router.post('/divisions/:id/assign-rep', assignRepresentative);
router.post('/remove-rep', removeRepresentative);
router.post('/divisions/:id/remove-rep', removeRepresentative);

// Students
router.get('/students', getStudents);
router.post('/students', createStudent);
router.post('/students/bulk', bulkImportStudents);
router.put('/students/:id', updateStudent);
router.delete('/students/:id', deleteStudent);
router.post('/students/:id/reset-password', resetStudentPassword);
router.post('/divisions/promote', promoteSemester);

export default router;
