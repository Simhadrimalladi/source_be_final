import asyncHandler from 'express-async-handler';
import mongoose from 'mongoose';
import { Employee } from '../models/Employee.js';
import { Counter } from '../models/Counter.js';
import { GENDERS } from '../config/constants.js';

async function nextEmployeeId() {
  const doc = await Counter.findOneAndUpdate(
    { key: 'employee' },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  const n = String(doc.seq).padStart(4, '0');
  return `EMP-${n}`;
}

function buildImageFields(req) {
  const fields = {};
  if (req.file) {
    fields.profileImageUrl = `/uploads/${req.file.filename}`;
    fields.profileImageBase64 = undefined;
  } else if (req.body?.profileImageBase64) {
    fields.profileImageBase64 = req.body.profileImageBase64;
    fields.profileImageUrl = undefined;
  }
  return fields;
}

function parseBoolean(v) {
  if (v === undefined || v === null || v === '') return undefined;
  if (typeof v === 'boolean') return v;
  const s = String(v).toLowerCase();
  if (s === 'true' || s === '1') return true;
  if (s === 'false' || s === '0') return false;
  return undefined;
}

export const summary = asyncHandler(async (req, res) => {
  const [total, active, inactive] = await Promise.all([
    Employee.countDocuments(),
    Employee.countDocuments({ isActive: true }),
    Employee.countDocuments({ isActive: false })
  ]);

  res.json({ success: true, total, active, inactive });
});

export const listEmployees = asyncHandler(async (req, res) => {
  const { q, gender, active, page = 1, limit = 20 } = req.query;

  const filter = {};

  if (gender && GENDERS.includes(gender)) filter.gender = gender;

  const isActive = parseBoolean(active);
  if (isActive !== undefined) filter.isActive = isActive;

  if (q) {
    const regex = new RegExp(String(q).trim(), 'i');
    filter.$or = [{ fullName: regex }, { employeeId: regex }, { state: regex }];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [items, total] = await Promise.all([
    Employee.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    Employee.countDocuments(filter)
  ]);

  res.json({
    success: true,
    page: pageNum,
    limit: limitNum,
    total,
    items
  });
});

export const getEmployee = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error('Invalid employee id');
  }

  const employee = await Employee.findById(id);
  if (!employee) {
    res.status(404);
    throw new Error('Employee not found');
  }

  res.json({ success: true, employee });
});

export const createEmployee = asyncHandler(async (req, res) => {
  const { fullName, gender, dob, state, isActive } = req.body || {};

  if (!fullName || !gender || !dob || !state) {
    res.status(400);
    throw new Error('fullName, gender, dob, and state are required');
  }

  if (!GENDERS.includes(gender)) {
    res.status(400);
    throw new Error(`gender must be one of: ${GENDERS.join(', ')}`);
  }

  const employeeId = await nextEmployeeId();
  const doc = await Employee.create({
    employeeId,
    fullName: String(fullName).trim(),
    gender,
    dob: new Date(dob),
    state: String(state).trim(),
    isActive: parseBoolean(isActive) ?? true,
    ...buildImageFields(req)
  });

  res.status(201).json({ success: true, employee: doc });
});

export const updateEmployee = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error('Invalid employee id');
  }

  const employee = await Employee.findById(id);
  if (!employee) {
    res.status(404);
    throw new Error('Employee not found');
  }

  const { fullName, gender, dob, state, isActive } = req.body || {};

  if (fullName !== undefined) employee.fullName = String(fullName).trim();
  if (state !== undefined) employee.state = String(state).trim();
  if (dob !== undefined) employee.dob = new Date(dob);

  if (gender !== undefined) {
    if (!GENDERS.includes(gender)) {
      res.status(400);
      throw new Error(`gender must be one of: ${GENDERS.join(', ')}`);
    }
    employee.gender = gender;
  }

  const activeParsed = parseBoolean(isActive);
  if (activeParsed !== undefined) employee.isActive = activeParsed;

  const img = buildImageFields(req);
  if (img.profileImageUrl !== undefined) employee.profileImageUrl = img.profileImageUrl;
  if (img.profileImageBase64 !== undefined) employee.profileImageBase64 = img.profileImageBase64;

  await employee.save();
  res.json({ success: true, employee });
});

export const deleteEmployee = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error('Invalid employee id');
  }

  const employee = await Employee.findByIdAndDelete(id);
  if (!employee) {
    res.status(404);
    throw new Error('Employee not found');
  }

  res.json({ success: true });
});

export const toggleEmployeeStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error('Invalid employee id');
  }

  const employee = await Employee.findById(id);
  if (!employee) {
    res.status(404);
    throw new Error('Employee not found');
  }

  employee.isActive = !employee.isActive;
  await employee.save();

  res.json({ success: true, employee });
});
