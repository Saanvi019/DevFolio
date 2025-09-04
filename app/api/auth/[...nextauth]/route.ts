import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { prisma } from "@/lib/prisma";

const handler=NextAuth({
  adapter:PrismaAdapter(prisma),
  providers:[
    CredentialsProvider({
    name: "login",
    
    credentials: {
      username: { label: "Username", type: "text", placeholder: "jsingh" },
      password: { label: "Password", type: "password" }
    },
    async authorize(credentials, req) {
      if (!credentials?.username || !credentials?.password){
        return null;
      }
      const user=await prisma.user.findUnique({
        where : {username: credentials.username},
      });
      if(!user || !user.password){
        return null;
      }
      const isValid=await bcrypt.compare(credentials.password,
        user.password
      );
      if(!isValid){
        return null;
      }
      return user;
    },
  }),
  GoogleProvider({
    clientId: process.env.GOOGLE_CLIENT_ID!,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET! 
  })
  ],
  session:{
    strategy:"jwt",
  },
  pages:{
    signIn:"/login",
  },
})