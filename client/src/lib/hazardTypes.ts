export interface HazardType {
  id: string;
  label: string;
  color: string;
  priority: 'High' | 'Medium' | 'Low';
}

export const hazardTypes: Record<string, HazardType> = {
  'tsunami': {
    id: 'tsunami',
    label: 'Tsunami',
    color: '#dc2626',
    priority: 'High'
  },
  'oil-spill': {
    id: 'oil-spill',
    label: 'Oil Spill',
    color: '#7c2d12',
    priority: 'High'
  },
  'high-waves': {
    id: 'high-waves',
    label: 'High Waves',
    color: '#ea580c',
    priority: 'Medium'
  },
  'storm-surge': {
    id: 'storm-surge',
    label: 'Storm Surge',
    color: '#9333ea',
    priority: 'Medium'
  },
  'coastal-erosion': {
    id: 'coastal-erosion',
    label: 'Coastal Erosion',
    color: '#ca8a04',
    priority: 'Low'
  },
  'general': {
    id: 'general',
    label: 'General Report',
    color: '#0ea5e9',
    priority: 'Low'
  }
};

export const priorityColors = {
  'High': '#dc2626',
  'Medium': '#ca8a04', 
  'Low': '#0ea5e9'
};
