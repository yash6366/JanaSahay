import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { randomBytes, createHmac, timingSafeEqual } from "node:crypto";
const prisma = new PrismaClient();
const secret = process.env.JWT_SECRET;
if (process.env.NODE_ENV === "production" && (!secret || secret.length < 32)) throw new Error("JWT_SECRET must be at least 32 characters in production");
const key = secret ?? "development-only-secret-change-me-32chars";
export function issueToken(payload: { sub: string; role: Role }) {
 const body = Buffer.from(JSON.stringify({ ...payload, exp: Date.now()+7*86400000, nonce: randomBytes(8).toString("hex") })).toString("base64url");
 const sig = createHmac("sha256", key).update(body).digest("base64url"); return `${body}.${sig}`;
}
export function readToken(token: string) { const [body,sig]=token.split("."); if(!body||!sig) return null; const expected=createHmac("sha256",key).update(body).digest(); let provided:Buffer; try{provided=Buffer.from(sig,"base64url")}catch{return null} if(provided.length!==expected.length||!timingSafeEqual(provided,expected))return null; try{const p=JSON.parse(Buffer.from(body,"base64url").toString()); return p.exp>Date.now()?p as {sub:string;role:Role}:null}catch{return null} }
export async function register(email:string,password:string) { const passwordHash=await bcrypt.hash(password,12); return prisma.user.create({data:{email:email.toLowerCase(),passwordHash},select:{id:true,email:true,role:true,createdAt:true}}); }
export async function login(email:string,password:string) { const user=await prisma.user.findUnique({where:{email:email.toLowerCase()}}); if(!user||!(await bcrypt.compare(password,user.passwordHash))) return null; return {token:issueToken({sub:user.id,role:user.role}),user:{id:user.id,email:user.email,role:user.role}}; }
export { prisma };
