import { TargetField, SourceColumn } from './types';

export const CANONICAL_FIELDS: TargetField[] = [
  { id: 'employee_id', label: 'Employee ID', required: true, type: 'string', description: 'Unique identifier for the employee' },
  { id: 'first_name', label: 'First Name', required: false, type: 'string', description: 'Employee first name' },
  { id: 'last_name', label: 'Last Name', required: false, type: 'string', description: 'Employee last name' },
  { id: 'date_of_birth', label: 'Date of Birth', required: false, type: 'date', description: 'Employee birth date (YYYY-MM-DD)' },
  { id: 'state', label: 'State', required: false, type: 'string', description: 'State of residence (2 letter code)' },
  { id: 'zip', label: 'Zip Code', required: false, type: 'string', description: 'Postal code' },
  { id: 'annual_salary', label: 'Annual Salary', required: false, type: 'number', description: 'Gross annual compensation' },
  { id: 'hire_date', label: 'Hire Date', required: false, type: 'date', description: 'Date of employment start' },
  { id: 'employment_status', label: 'Employment Status', required: false, type: 'enum', description: 'Active, Terminated, Leave' },
  { id: 'coverage_amount', label: 'Coverage Amount', required: true, type: 'number', description: 'Life insurance coverage volume' },
  { id: 'smoker', label: 'Smoker Status', required: false, type: 'boolean', description: 'Tobacco use indicator' },
  { id: 'dependent_count', label: 'Dependent Count', required: false, type: 'number', description: 'Number of claimed dependents' },
];

export const MOCK_UPLOAD_DATA: SourceColumn[] = [
  { id: 'col_0', header: 'Emp #', sampleValues: ['E001', 'E002', 'E003', 'E004', 'E005'] },
  { id: 'col_1', header: 'Given Name', sampleValues: ['John', 'Jane', 'Michael', 'Sarah', 'David'] },
  { id: 'col_2', header: 'Surname', sampleValues: ['Doe', 'Smith', 'Johnson', 'Williams', 'Brown'] },
  { id: 'col_3', header: 'DOB', sampleValues: ['1985-04-12', '1990-11-23', '1978-06-30', '1992-01-15', '1988-09-09'] },
  { id: 'col_4', header: 'St.', sampleValues: ['NY', 'CA', 'TX', 'FL', 'IL'] },
  { id: 'col_5', header: 'Postal', sampleValues: ['10001', '90210', '75001', '33101', '60601'] },
  { id: 'col_6', header: 'Annual Comp', sampleValues: ['75000', '120000', '95000', '68000', '110000'] },
  { id: 'col_7', header: 'Start Dt', sampleValues: ['2020-01-01', '2019-05-15', '2021-03-10', '2018-11-01', '2022-07-20'] },
  { id: 'col_8', header: 'Vol.', sampleValues: ['150000', '300000', '200000', '100000', '250000'] }, // Ambiguous 'Volume' -> Coverage Amount
  { id: 'col_9', header: 'Cigs', sampleValues: ['Yes', 'No', 'No', 'No', 'Yes'] }, // Slang -> Smoker
  { id: 'col_10', header: 'Kids', sampleValues: ['2', '0', '3', '1', '0'] },
  { id: 'col_11', header: 'Misc Info', sampleValues: ['N/A', 'Remote', 'Hybrid', 'N/A', 'Onsite'] }, // Should probably be unmapped
];
