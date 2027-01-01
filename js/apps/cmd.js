"use strict";

(() => {
    class LIKOCMD {
        constructor() {
            this.fs = window.LIKOFileSystem;
            this.currentPath = "/";
            if (!this.fs) {
                throw new Error("LIKO Virtual File System is not loaded.");
            }
        }

        getPrompt() {
            const suffix = this.currentPath === "/" ? "" : this.currentPath.replace(/\//g, "\\");
            return "C:\\Users\\LKwinSimu" + suffix + ">";
        }

        resolve(path = ".") {
            let value = String(path).trim().replace(/^["']|["']$/g, "");
            if (!value || value === ".") return this.currentPath;

            value = value.replace(/\\/g, "/");
            const rootPrefix = "C:/Users/LKwinSimu";
            if (value.toLowerCase() === rootPrefix.toLowerCase()) return "/";
            if (value.toLowerCase().startsWith(rootPrefix.toLowerCase() + "/")) {
                value = value.slice(rootPrefix.length);
            }

            if (value.startsWith("/")) return this.fs.normalizePath(value);
            return this.fs.normalizePath(this.currentPath + "/" + value);
        }

        execute(rawInput) {
            const input = String(rawInput || "").trim();
            if (!input) return "";

            const redirect = input.match(/^echo\s+(.+?)\s*>\s*(.+)$/i);
            if (redirect) {
                const path = this.resolve(redirect[2]);
                this.fs.writeFile(path, redirect[1]);
                return "File written: " + path;
            }

            const parts = input.match(/(?:[^\s"]+|"[^"]*")+/g) || [];
            const command = (parts.shift() || "").toLowerCase();
            const args = parts.map(part => part.replace(/^"|"$/g, ""));

            try {
                switch (command) {
                    case "help":
                    case "?":
                        return this.help();
                    case "cls":
                    case "clear":
                        return "__CLEAR__";
                    case "exit":
                        return "__EXIT__";
                    case "whoami":
                        return "LKwinSimu";
                    case "ver":
                        return "Microsoft Windows [Version 11.0.19045.2006]";
                    case "systeminfo":
                        return this.systemInfo();
                    case "date":
                        return new Date().toLocaleDateString();
                    case "time":
                        return new Date().toLocaleTimeString();
                    case "datetime":
                        return args[0]?.toLowerCase() === "now"
                            ? new Date().toLocaleString()
                            : "Usage: datetime now";
                    case "pwd":
                        return this.currentPath;
                    case "cd":
                        return this.changeDirectory(args[0]);
                    case "dir":
                        return this.listDirectory(args);
                    case "tree":
                        return this.tree(args[0] || this.currentPath);
                    case "mkdir":
                    case "md":
                        return this.makeDirectory(args[0]);
                    case "type":
                        return this.readFile(args[0]);
                    case "echo":
                        return args.join(" ");
                    case "touch":
                        return this.createFile(args[0]);
                    case "del":
                    case "erase":
                        return "برای جلوگیری از حذف تصادفی، دستور حذف در این نسخه فعال نیست.";
                    default:
                        return "'" + command + "' is not recognized as an internal or external command.\nType help for a list of commands.";
                }
            } catch (error) {
                return "Error: " + error.message;
            }
        }

        help() {
            return [
                "LIKO CMD - Available commands",
                "",
                "help          Show this help",
                "dir [path]    List files and folders",
                "dir /s        List all nested items",
                "cd [path]     Change current directory",
                "mkdir <name>  Create a folder",
                "tree [path]   Show folder tree",
                "type <file>   Read a text file",
                "touch <file>  Create an empty file",
                "echo <text>   Print text",
                "echo hi > a.txt  Write text to a file",
                "pwd           Show virtual path",
                "whoami        Show current user",
                "systeminfo    Show simulator information",
                "date / time   Show current date or time",
                "datetime now  Show date and time",
                "cls           Clear screen",
                "exit          Close this window",
                "",
                "Note: Commands operate only on the simulator's virtual files."
            ].join("\n");
        }

        changeDirectory(target) {
            if (!target) return this.currentPath;
            const next = this.resolve(target);
            this.fs.list(next);
            this.currentPath = next;
            return "";
        }

        listDirectory(args) {
            const recursive = args.some(arg => arg.toLowerCase() === "/s");
            const target = args.find(arg => arg.toLowerCase() !== "/s");
            const path = this.resolve(target || ".");
            const lines = [" Directory of " + path, ""];
            let count = 0;

            const walk = (folder, depth = 0) => {
                for (const item of this.fs.list(folder)) {
                    const indent = "  ".repeat(depth);
                    if (item.type === "directory") {
                        lines.push(indent + "<DIR>          " + item.name);
                        count++;
                        if (recursive) {
                            const child = folder === "/" ? "/" + item.name : folder + "/" + item.name;
                            walk(child, depth + 1);
                        }
                    } else {
                        lines.push(indent + String(item.size).padStart(8) + "  " + item.name);
                        count++;
                    }
                }
            };

            walk(path);
            lines.push("", count + " item(s)");
            return lines.join("\n");
        }

        tree(target) {
            const root = this.resolve(target);
            const lines = [root];
            const walk = (folder, prefix = "") => {
                const items = this.fs.list(folder);
                items.forEach((item, index) => {
                    const last = index === items.length - 1;
                    lines.push(prefix + (last ? "└── " : "├── ") + item.name);
                    if (item.type === "directory") {
                        const child = folder === "/" ? "/" + item.name : folder + "/" + item.name;
                        walk(child, prefix + (last ? "    " : "│   "));
                    }
                });
            };
            walk(root);
            return lines.join("\n");
        }

        makeDirectory(name) {
            if (!name) return "Usage: mkdir <folder>";
            const path = this.resolve(name);
            this.fs.createFolder(path);
            return "Directory created: " + path;
        }

        createFile(name) {
            if (!name) return "Usage: touch <filename>";
            const path = this.resolve(name);
            this.fs.writeFile(path, "");
            return "File created: " + path;
        }

        readFile(name) {
            if (!name) return "Usage: type <filename>";
            return this.fs.readFile(this.resolve(name));
        }

        systemInfo() {
            const stats = this.fs.getStats();
            return [
                "Host Name:                 LKwinSimu",
                "OS Name:                   LIKO Desktop Web Simulator",
                "OS Version:                11.0.19045.2006 (simulated)",
                "System Type:               Browser-based virtual environment",
                "Virtual Files:             " + stats.files,
                "Virtual Directories:       " + stats.directories,
                "Virtual Storage:           " + stats.bytes + " characters",
                "Real operating system:     Not accessible"
            ].join("\n");
        }
    }

    window.LIKOCMD = LIKOCMD;
})();