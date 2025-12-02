import crypto from "crypto";

export const generateReferralCode = () => {
  
  return crypto.randomBytes(3).toString("hex");
};
