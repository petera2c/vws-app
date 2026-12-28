import {
  AccessoriesType,
  ClotheType,
  EyeType,
  EyebrowType,
  FacialHairType,
  MouthType,
  TopType,
} from "@gamepark/avataaars";

const matchesEnum = (values: string[], value: string) => {
  for (const item of values) {
    if (item === value) return true;
  }
  return false;
};

const isTopType = (value: string): value is TopType =>
  matchesEnum(Object.values(TopType), value);

const isAccessoriesType = (value: string): value is AccessoriesType =>
  matchesEnum(Object.values(AccessoriesType), value);

const isFacialHairType = (value: string): value is FacialHairType =>
  matchesEnum(Object.values(FacialHairType), value);

const isClotheType = (value: string): value is ClotheType =>
  matchesEnum(Object.values(ClotheType), value);

const isEyeType = (value: string): value is EyeType =>
  matchesEnum(Object.values(EyeType), value);

const isEyebrowType = (value: string): value is EyebrowType =>
  matchesEnum(Object.values(EyebrowType), value);

const isMouthType = (value: string): value is MouthType =>
  matchesEnum(Object.values(MouthType), value);

export const toTopType = (value?: string) => {
  if (value && isTopType(value)) return value;
};

export const toAccessoriesType = (value?: string) => {
  if (value && isAccessoriesType(value)) return value;
};

export const toFacialHairType = (value?: string) => {
  if (value && isFacialHairType(value)) return value;
};

export const toClotheType = (value?: string) => {
  if (value && isClotheType(value)) return value;
};

export const toEyeType = (value?: string) => {
  if (value && isEyeType(value)) return value;
};

export const toEyebrowType = (value?: string) => {
  if (value && isEyebrowType(value)) return value;
};

export const toMouthType = (value?: string) => {
  if (value && isMouthType(value)) return value;
};
