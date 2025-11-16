import { Param, Body, Controller, Post, Get, Patch, UsePipes, ValidationPipe, ParseIntPipe } from '@nestjs/common';
import { UsersService } from './users.service';
import { createUserDto } from './dtos/CreateUser.dto';
import { UpdateUserDto } from './dtos/UpdateUser.dto';

@Controller('users')
export class UsersController {
    constructor(private usersService: UsersService){}

        @Post()
        @UsePipes(ValidationPipe)
        createUser(@Body() createUserDto: createUserDto){
            return this.usersService.createUser(createUserDto);
        }

        @Get()
        getUsers() {
            return this.usersService.getUsers();
        }

        @Get(':id')
        getUserById(@Param('id', ParseIntPipe) id: number) {
            return this.usersService.getUserById(id);
        }

        @Patch(':id')
        updateUserById(
            @Param('id', ParseIntPipe) id: number, @Body() updateUserDto: UpdateUserDto){
            return this.usersService.updateUserById(id, updateUserDto);
        }

}
