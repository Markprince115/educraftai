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
        <header className="flex items-center justify-between p-4 bg-white dark:bg-neutral-950 shadow-md z-20">
            <Link href="/" className="flex items-center text-2xl font-bold text-gray-800 dark:text-white">
                <Notebook className="mr-2 text-neutral-500" />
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
                    <div className="flex items-center justify-center gap-2">
                        <Link
                            href="/login"
                            className="px-5 py-1 bg-transparent border border-neutral-500 rounded-full text-neutral-600 dark:text-white hover:bg-neutral-500"
                        >
                            Login
                        </Link>
                        <Link
                            href="/signup"
                            className="px-5 py-1 bg-transparent border border-neutral-500 rounded-full text-neutral-600 dark:text-white hover:bg-neutral-500"
                        >
                            Signp
                        </Link>
                    </div>
                )}
            </div>
        </header>
    );
};

export default Header;
