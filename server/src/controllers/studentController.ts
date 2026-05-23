import { Request, Response } from 'express';
import Student from '../models/Student';
import { encryptField, decryptField, decryptFrontendField } from '../utils/crypto';

// Encrypt all sensitive fields with backend key (Level 2)
const encryptStudentData = (body: Record<string, string>) => ({
  fullName: encryptField(body.fullName),
  email: encryptField(body.email),
  phone: encryptField(body.phone),
  dob: encryptField(body.dob),
  gender: encryptField(body.gender),
  address: encryptField(body.address),
  courseEnrolled: encryptField(body.courseEnrolled),
  password: encryptField(body.password),
});

// Decrypt backend level (Level 2) — returns Level-1 encrypted data to frontend
const decryptStudentData = (student: Record<string, string>) => ({
  fullName: decryptField(student.fullName),
  email: decryptField(student.email),
  phone: decryptField(student.phone),
  dob: decryptField(student.dob),
  gender: decryptField(student.gender),
  address: decryptField(student.address),
  courseEnrolled: decryptField(student.courseEnrolled),
  // password is NOT sent back to frontend
});

// POST /api/register
// POST /api/register
export const registerStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const body = req.body as Record<string, string>;

    let plainEmail: string;
    let plainPhone: string;
    try {
      plainEmail = decryptFrontendField(body.email);
      plainPhone = decryptFrontendField(body.phone);
    } catch {
      res.status(400).json({ message: 'Invalid payload' });
      return;
    }

    const allStudents = await Student.find({}, { email: 1, phone: 1 });
    for (const s of allStudents) {
      try {
        const existingEmail = decryptFrontendField(decryptField(s.email));
        if (existingEmail === plainEmail) {
          res.status(409).json({ message: 'Email already registered' });
          return;
        }
        const existingPhone = decryptFrontendField(decryptField(s.phone));
        if (existingPhone === plainPhone) {
          res.status(409).json({ message: 'Phone number already registered' });
          return;
        }
      } catch {
        continue;
      }
    }

    const encryptedData = encryptStudentData(body);
    const student = new Student(encryptedData);
    const saved = await student.save();

    res.status(201).json({ message: 'Student registered successfully', id: saved._id });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    res.status(500).json({ message: msg });
  }
};

// PUT /api/student/:id
export const updateStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const body = req.body as Record<string, string>;

    // Duplicate email check — exclude the student being updated
    let plainEmail: string;
    try {
      plainEmail = decryptFrontendField(body.email);
    } catch {
      res.status(400).json({ message: 'Invalid payload' });
      return;
    }

    const allStudents = await Student.find({ _id: { $ne: id } }, { email: 1 });
    for (const s of allStudents) {
      try {
        const existing = decryptFrontendField(decryptField(s.email));
        if (existing === plainEmail) {
          res.status(409).json({ message: 'Email already in use by another account' });
          return;
        }
      } catch {
        continue;
      }
    }

    const encryptedData = encryptStudentData(body);
    const updated = await Student.findByIdAndUpdate(id, encryptedData, { new: true });

    if (!updated) {
      res.status(404).json({ message: 'Student not found' });
      return;
    }

    res.status(200).json({ message: 'Student updated successfully' });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    res.status(500).json({ message: msg });
  }
};

// GET /api/student/:id  — used to verify the session is still valid
export const getStudentById = async (req: Request, res: Response): Promise<void> => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      res.status(404).json({ message: 'Student not found' });
      return;
    }
    res.status(200).json({ exists: true });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};
// GET /api/students
export const getAllStudents = async (_req: Request, res: Response): Promise<void> => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });

    // Decrypt Level-2 → send Level-1 encrypted data to frontend
    const decryptedStudents = students.map((s) => ({
      _id: s._id,
      ...decryptStudentData({
        fullName: s.fullName,
        email: s.email,
        phone: s.phone,
        dob: s.dob,
        gender: s.gender,
        address: s.address,
        courseEnrolled: s.courseEnrolled,
        password: s.password,
      }),
      createdAt: s.createdAt,
    }));

    res.status(200).json(decryptedStudents);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    res.status(500).json({ message: msg });
  }
};


// DELETE /api/student/:id
export const deleteStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const deleted = await Student.findByIdAndDelete(id);

    if (!deleted) {
      res.status(404).json({ message: 'Student not found' });
      return;
    }

    res.status(200).json({ message: 'Student deleted successfully' });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    res.status(500).json({ message: msg });
  }
};

// POST /api/login
export const loginStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body as { email: string; password: string };

    let plainEmail: string;
    let plainPassword: string;
    try {
      plainEmail = decryptFrontendField(email);
      plainPassword = decryptFrontendField(password);
    } catch {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    if (!plainEmail || !plainPassword) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    const students = await Student.find();
    let foundStudent = null;

    for (const s of students) {
      try {
        const dbPlainEmail    = decryptFrontendField(decryptField(s.email));
        const dbPlainPassword = decryptFrontendField(decryptField(s.password));

        if (dbPlainEmail === plainEmail && dbPlainPassword === plainPassword) {
          foundStudent = s;
          break;
        }
      } catch {
        continue;
      }
    }

    if (!foundStudent) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    res.status(200).json({
      message: 'Login successful',
      student: { _id: foundStudent._id, email },
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    res.status(500).json({ message: msg });
  }
};
