export const getAgeFromBirthDate = (birthDate: number) => {
  const birth = new Date(birthDate);
  if (Number.isNaN(birth.getTime())) return 0;
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const monthDiff = now.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate()))
    age -= 1;
  return age;
};

export const isUnder18 = (birthDate: unknown) => {
  if (typeof birthDate !== "number") return false;
  return getAgeFromBirthDate(birthDate) < 18;
};

export const canUseVideoChat = (birthDate: unknown) => {
  if (typeof birthDate !== "number") return false;
  return getAgeFromBirthDate(birthDate) >= 18;
};
