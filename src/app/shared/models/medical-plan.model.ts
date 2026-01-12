 export interface CoverageSelection {
  type: string;      
  employee: boolean;   
  dependent: boolean; 
}

export interface PlanRate {
  coverageType: string;   
  coverageCode: string;    
  rate: number;            
  projectedRate: number;   
  districtDollar: number;  
  districtPercent: number; 
}

export interface MedicalPlan {
  id: string;
  planCode: string;
  planName: string;
  active: boolean;

  coverages: CoverageSelection[];

  contribution: 'CH44' | 'CH44_GSHP' | 'CH78' | 'NONE';

  assignedEmployees: number;

  rates: PlanRate[];
}
