export type InfoItem = 'address' | 'postalCode' | 'station' | 'landmark';

export interface LocationInfo {
  address?: string;
  postalCode?: string;
  station?: string;
  landmarks?: string[];
}

export type RootStackParamList = {
  Select: undefined;
  Result: { selected: InfoItem[] };
};
