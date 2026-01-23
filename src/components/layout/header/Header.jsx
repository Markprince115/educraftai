// header with the logo text(educraftai with a notebook symbol) while dark and light theme toggle and login or sign up button. if user logged in display user icon with a dropdown for dashboard and logout
// use themestore logic and theme logic i created from store/themestore.js for the theme toggle
// i created auth logic too use that instead of clerk
'use client';
import React from "react";
import useAuthStore, { selectUser, selectIsAuthenticated } from "../../../../store/AuthStore";
import Link from "next/link";
import { Circle, Notebook, Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useTheme } from "next-themes";

const Header = () => {
    const { setTheme } = useTheme()
    const isAuthenticated = useAuthStore(selectIsAuthenticated);
    const user = useAuthStore(selectUser);
    const logout = useAuthStore((s) => s.logout);
    
    return (
        <header className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 shadow-md z-20">
            <Link href="/" className="flex items-center text-2xl font-bold text-gray-800 dark:text-white">
                <Notebook className="mr-2 text-blue-500" />
                EducraftAI
            </Link>
            <div className="flex items-center space-x-4">
        
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon">
                      <Sun className="h-[1.2rem] w-[1.2rem] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
                      <Moon className="absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
                      <span className="sr-only">Toggle theme</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setTheme("light")}>
                      Light
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setTheme("dark")}>
                      Dark
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setTheme("system")}>
                      System
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                {isAuthenticated ? (
                    <div className="relative group">
                        <button className="flex items-center space-x-2 focus:outline-none">
                            <Circle className="text-3xl text-gray-800 dark:text-white" />
                            <span className="text-gray-800 dark:text-white">{user?.name}</span>
                        </button>
                        <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-700 rounded shadow-lg hidden group-hover:block">
                            <Link
                                href="/dashboard"
                                className="block px-4 py-2 text-gray-800 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-600"
                            >
                                Dashboard
                            </Link>
                            <button
                                onClick={logout}
                                className="w-full text-left px-4 py-2 text-gray-800 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-600"
                            > 
                                Logout
                            </button>
                        </div>
                    </div>
                ) : (
                    <Link
                        href="/login"
                        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                    >
                        Login / Sign Up
                    </Link>
                )}
            </div>
        </header>
    );
};

export default Header;
