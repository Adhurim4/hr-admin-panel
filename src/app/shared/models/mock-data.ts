import { CoverageCode } from './coverage-code.model';
import { MedicalPlan } from './medical-plan.model';

export const MOCK_COVERAGE_CODES: CoverageCode[] = [
  { id: 'C1', code: 'MM', description: 'Major Medical', active: true },
  { id: 'C2', code: 'HSP', description: 'Hospitalization', active: true },
  { id: 'C3', code: 'RX', description: 'Prescription Drug', active: true },
  { id: 'C4', code: 'DEN', description: 'Dental Coverage', active: true },
  { id: 'C5', code: 'VIS', description: 'Vision Coverage', active: true },
  { id: 'C6', code: 'OTH', description: 'Other Medical', active: true },
  { id: 'C7', code: 'WVR', description: 'Waiver Plan', active: true },
  { id: 'C8', code: 'SI', description: 'Self Insured', active: true },
  { id: 'C9', code: 'LTD', description: 'Long Term Disability', active: false },
  { id: 'C10', code: 'STD', description: 'Short Term Disability', active: false },
];

export const MOCK_MEDICAL_PLANS: MedicalPlan[] = [
  {
    id: 'P1',
    planCode: 'BASIC-MM',
    planName: 'Basic Major Medical',
    active: true,
    coverages: [
  { type: 'MM', employee: true, dependent: false },
  { type: 'RX', employee: true, dependent: false },
],
rates: [], 
    contribution: 'CH44',
    assignedEmployees: 42,
   
  },
  {
    id: 'P2',
    planCode: 'STD-MM',
    planName: 'Standard Medical Plan',
    active: true,
    coverages: [
  { type: 'MM', employee: true, dependent: false },
  { type: 'RX', employee: true, dependent: false },
],
rates: [],
    contribution: 'CH44_GSHP',
    assignedEmployees: 128,
    
  },
  {
    id: 'P3',
    planCode: 'PREM-MM',
    planName: 'Premium Medical Plan',
    active: true,
    coverages: [
  { type: 'MM', employee: true, dependent: false },
  { type: 'RX', employee: true, dependent: false },
],
rates: [],
    contribution: 'CH78',
    assignedEmployees: 86,
    
  },
  {
    id: 'P4',
    planCode: 'FULL-HLTH',
    planName: 'Full Health Coverage',
    active: true,
    coverages: [
  { type: 'MM', employee: true, dependent: false },
  { type: 'RX', employee: true, dependent: false },
],
rates: [],
    contribution: 'CH78',
    assignedEmployees: 64,
     
  },
  {
    id: 'P5',
    planCode: 'DENTAL-ONLY',
    planName: 'Dental Only Plan',
    active: true,
   coverages: [
  { type: 'MM', employee: true, dependent: false },
  { type: 'RX', employee: true, dependent: false },
],
rates: [],
    contribution: 'NONE',
    assignedEmployees: 19,
    
  },
  {
    id: 'P6',
    planCode: 'VISION-ONLY',
    planName: 'Vision Only Plan',
    active: true,
     coverages: [
  { type: 'MM', employee: true, dependent: false },
  { type: 'RX', employee: true, dependent: false },
],
rates: [],
    contribution: 'NONE',
    assignedEmployees: 11,
    
  },
  {
    id: 'P7',
    planCode: 'WAIVER-EMP',
    planName: 'Employee Waiver Plan',
    active: true,
      coverages: [
  { type: 'MM', employee: true, dependent: false },
  { type: 'RX', employee: true, dependent: false },
],
rates: [],
    contribution: 'NONE',
    assignedEmployees: 210,
     
  },
  {
    id: 'P8',
    planCode: 'SELF-INS',
    planName: 'Self Insured Medical',
    active: true,
       coverages: [
  { type: 'MM', employee: true, dependent: false },
  { type: 'RX', employee: true, dependent: false },
],
rates: [],
    contribution: 'CH44',
    assignedEmployees: 37,
   
  },
  {
    id: 'P9',
    planCode: 'OLD-MM',
    planName: 'Legacy Medical Plan',
    active: false,
      coverages: [
  { type: 'MM', employee: true, dependent: false },
  { type: 'RX', employee: true, dependent: false },
],
rates: [],
    contribution: 'CH44',
    assignedEmployees: 0,
    
  },
  {
    id: 'P10',
    planCode: 'RETIREE',
    planName: 'Retiree Medical Plan',
    active: false,
      coverages: [
  { type: 'MM', employee: true, dependent: false },
  { type: 'RX', employee: true, dependent: false },
],
rates: [],
    contribution: 'NONE',
    assignedEmployees: 0,
     
  },
];
