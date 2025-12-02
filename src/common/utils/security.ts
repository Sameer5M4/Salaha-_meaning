import bcrypt from "bcrypt";
import jwt, { SignOptions } from "jsonwebtoken";
import CryptoJS from "crypto-js";
import config from "../config/config";

class SecurityService {
  private saltRounds: number;
  private jwtSecret: string;
  private tokenTime: string;
  private refreshTokenSecret: string;
  private refreshTokenTime: string;
  private encryptionKey: string;

  constructor() {
    this.saltRounds = config.saltRounds;
    this.jwtSecret = config.jwtSecret ?? "";
    this.tokenTime = config.tokenTime;
    this.refreshTokenSecret = config.refreshTokenSecret ?? "";
    this.refreshTokenTime = config.refreshTokenTime;
    this.encryptionKey = config.encryptionKey ?? "";
  }

  async encryptPassword(password: string): Promise<string> {
    try {
      const hashedPassword = await bcrypt.hash(password, this.saltRounds);
      return hashedPassword;
    } catch (error) {
      throw new Error("Error encrypting password");
    }
  }

  async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    try {
      return await bcrypt.compare(password, hashedPassword);
    } catch (error) {
      throw new Error("Error verifying password");
    }
  }

  encryptPayload(payload: any): string {
    const ciphertext = CryptoJS.AES.encrypt(
      JSON.stringify(payload),
      this.encryptionKey
    ).toString();
    return ciphertext;
  }

  decryptPayload(ciphertext: string): any {
    const bytes = CryptoJS.AES.decrypt(ciphertext, this.encryptionKey);
    return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
  }

  async generateTokens(user: any): Promise<{ accessToken: string; refreshToken: string }> {
    const encryptedPayload = this.encryptPayload(user);

    const accessToken = jwt.sign(
      { data: encryptedPayload },
      this.jwtSecret,
      {
        algorithm: "HS256",
        expiresIn: this.tokenTime,
      } as SignOptions
    );

    const refreshToken = jwt.sign(
      { data: encryptedPayload },
      this.refreshTokenSecret,
      {
        algorithm: "HS256",
        expiresIn: this.refreshTokenTime,
      } as SignOptions
    );

    return { accessToken, refreshToken };
  }

  verifyAccessToken(token: string): any {
    try {
      const decoded: any = jwt.verify(token, this.jwtSecret, {
        algorithms: ["HS256"],
      });
      return this.decryptPayload(decoded.data);
    } catch (error) {
      throw new Error("Invalid access token");
    }
  }

  verifyRefreshToken(refreshToken: string): any {
    try {
      const decoded: any = jwt.verify(refreshToken, this.refreshTokenSecret, {
        algorithms: ["HS256"],
      });
      return this.decryptPayload(decoded.data);
    } catch (error) {
      throw new Error("Invalid refresh token");
    }
  }

  async refreshAccessToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      const decoded: any = jwt.verify(refreshToken, this.refreshTokenSecret, {
        algorithms: ["HS256"],
      });
      const decryptedPayload = this.decryptPayload(decoded.data);
      return await this.generateTokens(decryptedPayload);
    } catch (error) {
      throw new Error("Invalid refresh token");
    }
  }
}

export default new SecurityService();