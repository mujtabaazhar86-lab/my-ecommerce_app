
// import NextAuth from "next-auth";
// import CredentialsProvider from "next-auth/providers/credentials";
// import GoogleProvider from "next-auth/providers/google";
// import bcrypt from "bcryptjs";
// import { z } from "zod";
// import { prisma } from "@/lib/prisma";

// const credentialsSchema = z.object({
//   email: z.string().trim().email().max(254)
//     .transform((email) => email.toLowerCase()),
//   password: z.string().min(1).max(72),
// });

// export const authOptions = {
//   providers: [
//     CredentialsProvider({
//       name: "Credentials",

//       credentials: {
//         email: {
//           label: "Email",
//           type: "email",
//         },
//         password: {
//           label: "Password",
//           type: "password",
//         },
//       },

//       async signIn({ account, user, profile }) {
//         if (account?.provider !== "google") {
//           return true;
//         }

//         try {
//           if (!user.email || profile?.email_verified !== true) {
//             return false;
//           }

//           const email = user.email.trim().toLowerCase();

//           // Look for an account already associated with this Google provider.
//           const linkedAccount = await prisma.account.findUnique({
//             where: {
//               provider_providerAccountId: {
//                 provider: "google",
//                 providerAccountId: account.providerAccountId,
//               },
//             },
//             include: {
//               user: true,
//             },
//           });

//           if (linkedAccount) {
//             user.id = String(linkedAccount.user.id);
//             user.name = linkedAccount.user.name;
//             user.email = linkedAccount.user.email;
//             user.image = linkedAccount.user.image || null;
//             user.role = linkedAccount.user.role;
//             return true;
//           }

//           // Don't silently connect Google to an existing credentials account.
//           const existingUser = await prisma.user.findUnique({
//             where: { email },
//           });

//           if (existingUser) {
//             return false;
//           }

//           const dbUser = await prisma.user.create({
//             data: {
//               name: user.name || "Customer",
//               email,
//               image: user.image || null,
//             },
//           });

//           user.id = String(dbUser.id);
//           user.name = dbUser.name;
//           user.email = dbUser.email;
//           user.image = dbUser.image || null;
//           user.role = dbUser.role;

//           return true;
//         } catch (error) {
//           console.error("Google authentication error:", error);
//           return false;
//         }
//       }
//     }),

//     GoogleProvider({
//       clientId: process.env.GOOGLE_CLIENT_ID,
//       clientSecret: process.env.GOOGLE_CLIENT_SECRET,
//       httpOptions: {
//         timeout: 20000,
//       },
//     }),
//   ],


//   callbacks: {
//     async signIn({ account, user, profile }) {
//       if (account?.provider !== "google") {
//         return true;
//       }

//       try {
//         if (!user.email || profile?.email_verified !== true) {
//           return false;
//         }

//         const email = user.email.trim().toLowerCase();

//         let dbUser = await prisma.user.findUnique({
//           where: { email },
//         });

//         if (!dbUser) {
//           try {
//             dbUser = await prisma.user.create({
//               data: {
//                 name: user.name || "Customer",
//                 email,
//                 image: user.image || null,
//               },
//             });
//           } catch (error) {
//             if (error?.code !== "P2002") throw error;

//             dbUser = await prisma.user.findUnique({
//               where: { email },
//             });
//           }
//         }

//         if (!dbUser) return false;

//         user.id = dbUser.id;
//         user.name = dbUser.name;
//         user.email = dbUser.email;
//         user.image = dbUser.image || null;
//         user.role = dbUser.role;
//         user.roleSelected = dbUser.roleSelected;

//         return true;
//       } catch (error) {
//         console.error("Google authentication error:", error);
//         return false;
//       }
//     },

//     async jwt({ token, user, trigger, session }) {
//       if (user) {
//         token.id = user.id;
//         token.role = user.role;
//         token.roleSelected = user.roleSelected;
//         token.name = user.name;
//         token.email = user.email;
//         token.image = user.image || null;
//       }

//       if (trigger === "update" && session) {
//         if (
//           typeof session.name === "string" &&
//           session.name.trim().length > 0 &&
//           session.name.length <= 100
//         ) {
//           token.name = session.name.trim();
//         }

//         if (
//           session.image === null ||
//           (typeof session.image === "string" &&
//             session.image.length <= 2048)
//         ) {
//           token.image = session.image;
//         }
//       }

//       return token;
//     },

//     async session({ session, token }) {
//       if (session.user) {
//         session.user.id = token.id;
//         session.user.role = token.role;
//         session.user.roleSelected = token.roleSelected;
//         session.user.name = token.name;
//         session.user.email = token.email;
//         session.user.image = token.image || null;
//       }

//       return session;
//     },
//   },


//   session: {
//     strategy: "jwt",
//     maxAge: 30 * 24 * 60 * 60,
//   },

//   pages: {
//     signIn: "/login",
//     error: "/login",
//   },

//   secret: process.env.NEXTAUTH_SECRET,
// };

// const handler = NextAuth(authOptions);

// export { handler as GET, handler as POST };

import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const credentialsSchema = z.object({
  email: z.string().trim().email().max(254)
    .transform((email) => email.toLowerCase()),
  password: z.string().min(1).max(72),
});

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",

      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },

      async authorize(credentials) {
        try {
          const result = credentialsSchema.safeParse(credentials);

          if (!result.success) return null;

          const { email, password } = result.data;

          const dbUser = await prisma.user.findUnique({
            where: { email },
          });

          if (!dbUser?.password) return null;

          const passwordMatches = await bcrypt.compare(
            password,
            dbUser.password
          );

          if (!passwordMatches) return null;

          return {
            id: String(dbUser.id),
            name: dbUser.name,
            email: dbUser.email,
            image: dbUser.image || null,
            role: dbUser.role,
            roleSelected: dbUser.roleSelected,
          };
        } catch (error) {
          console.error("Credentials authentication error:", error);
          return null;
        }
      },
    }),

    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      httpOptions: {
        timeout: 20000,
      },
    }),
  ],

  callbacks: {
    async signIn({ account, user, profile }) {
      if (account?.provider !== "google") return true;

      try {
        if (
          !user.email ||
          profile?.email_verified !== true
        ) {
          return false;
        }

        const email = user.email.trim().toLowerCase();

        let dbUser = await prisma.user.findUnique({
          where: { email },
        });

        if (dbUser?.password) {
          // Do not automatically link Google to an existing
          // password-based account.
          return false;
        }

        if (!dbUser) {
          try {
            dbUser = await prisma.user.create({
              data: {
                name: user.name || "Customer",
                email,
                image: user.image || null,
                // roleSelected should default to false.
              },
            });
          } catch (error) {
            if (error?.code !== "P2002") throw error;

            dbUser = await prisma.user.findUnique({
              where: { email },
            });

            if (!dbUser || dbUser.password) return false;
          }
        }

        if (!dbUser) return false;

        user.id = String(dbUser.id);
        user.name = dbUser.name;
        user.email = dbUser.email;
        user.image = dbUser.image || null;
        user.role = dbUser.role;
        user.roleSelected = dbUser.roleSelected;

        return true;
      } catch (error) {
        console.error("Google authentication error:", error);
        return false;
      }
    },

    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.roleSelected = user.roleSelected;
        token.name = user.name;
        token.email = user.email;
        token.image = user.image || null;
      }

      // Reload the latest profile when useSession().update() runs.
      if (trigger === "update" && token.id) {
        const dbUser = await prisma.user.findUnique({
          where: { id: String(token.id) },
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            role: true,
            roleSelected: true,
          },
        });

        if (dbUser) {
          token.id = String(dbUser.id);
          token.name = dbUser.name;
          token.email = dbUser.email;
          token.image = dbUser.image || null;
          token.role = dbUser.role;
          token.roleSelected = dbUser.roleSelected;
        }
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.roleSelected = token.roleSelected;
        session.user.name = token.name;
        session.user.email = token.email;
        session.user.image = token.image || null;
      }

      return session;
    },
  },

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },

  pages: {
    signIn: "/login",
    error: "/login",
  },

  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
