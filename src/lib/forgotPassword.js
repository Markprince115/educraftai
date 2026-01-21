// forgot password js to handle forgot password functionality
import prisma from "./prisma";
import { hashPassword } from "./passwordHash";

// set new password
export async function setNewPassword(email, newPassword) {
    // find user by email
    const user = await prisma.user.findUnique({
        where: { email: email },
    });
    if (!user) {
        throw new Error("User not found");
    }
    // hash new password
    const hashedPassword = await hashPassword(newPassword);
    // update user's password
    await prisma.user.update({
        where: { email: email },
        data: { password: hashedPassword },
    });
    return true;
}

// get user by email
export async function getUserByEmail(email) {
    return prisma.user.findUnique({
        where: { email: email },
    });
}
