import { HttpException, Injectable } from '@nestjs/common'; // Nest decorators & exceptions
import { Prisma } from '@prisma/client'; // Prisma types (UserCreateInput, UserUpdateInput, etc.)
import { PrismaService } from 'src/prisma/prisma.service'; // Custom service that exposes a PrismaClient instance

@Injectable() // Marks the class as a Nest provider that can be injected into controllers/services
export class UsersService {
    // The PrismaService is injected by Nest; it wraps the generated PrismaClient
    constructor(private prisma: PrismaService){}

    // Create a new user using the Prisma-generated types for strong typing
    async createUser(data: Prisma.UserCreateInput) {

        // Query the database for a user with the provided username to prevent duplicates
        const checkUserExists = await this.prisma.user.findUnique({ where: { username: data.username }});

        // If a user with that username already exists, throw an HTTP error (client code can map this to a 404/409)
        if (checkUserExists) {
            throw new HttpException('Username is already taken', 404);
        } else {
            // Username is free — create and return the new user record
            return this.prisma.user.create({ data });
        }
    }

    // Return all users
    getUsers() {
        return this.prisma.user.findMany(); // Prisma client's `findMany` on the `user` delegate
    }

    // Get a single user by numeric id
    getUserById(id: number) {
        // findUnique returns the record that matches the unique selector or null
        return this.prisma.user.findUnique({ where: { id: id } });
        /*
          Note: if you wanted to look up by username instead, you'd use:
          return this.prisma.user.findUnique({ where: { username: username } });
          and add `username` as a function parameter.
        */
    }

    // Update a user by id; uses Prisma's UserUpdateInput for the update payload
    async updateUserById(id: number, data: Prisma.UserUpdateInput) {
        // Ensure the user exists before attempting updates
        const findUser = await this.getUserById(id);
        if (!findUser) throw new HttpException('User Not Found', 404);

        // If the update payload includes a username, ensure it's not already taken by another user
        if (data.username) {
            // NOTE: this shadows the outer `findUser` variable name; it's local to this block
            const findUser = await this.prisma.user.findUnique({ where: { username: data.username as string }});

            // If we found a user with the requested username, block the update to avoid duplicates
            if (findUser) throw new HttpException('Username is already taken', 404);
        }
        return this.prisma.user.update({ where: { id }, data });

        // If you want to perform the update here, you'd call:
        // return this.prisma.user.update({ where: { id }, data });
        // This function currently only performs validation and does not execute the update.
    }
}
