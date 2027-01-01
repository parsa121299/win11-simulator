"use strict";

(() => {
    class LIKOCMD {
        constructor() {
            this.fs = window.LIKOFileSystem;
            this.currentPath = "/";
            this.history = [];
            this.windowTitle = "LIKO CMD";
            this.promptText = null;
            this.color = "default";
            this.startedAt = Date.now();
            this.processes = [
                { pid: 1, name: "LIKO Desktop" },
                { pid: 2, name: "LIKO CMD" },
                { pid: 3, name: "LIKO Virtual FileSystem" }
            ];
            if (!this.fs) throw new Error("LIKO Virtual File System is not loaded.");
        }

        getPrompt() {
            const suffix = this.currentPath === "/" ? "" : this.currentPath.replace(/\//g, "\\");
            return this.promptText || ("C:\\Users\\LKwinSimu" + suffix + ">");
        }

        resolve(path = ".") {
            let value = String(path).trim().replace(/^["']|["']$/g, "");
            if (!value || value === ".") return this.currentPath;
            value = value.replace(/\\/g, "/");
            const root = "C:/Users/LKwinSimu";
            if (value.toLowerCase() === root.toLowerCase()) return "/";
            if (value.toLowerCase().startsWith(root.toLowerCase() + "/")) value = value.slice(root.length);
            if (/^[a-z]:\//i.test(value)) throw new Error("این درایو در محیط مجازی وجود ندارد.");
            if (value.startsWith("/")) return this.fs.normalizePath(value);
            return this.fs.normalizePath(this.currentPath + "/" + value);
        }

        get commands() {
            return [
                "help", "?", "cls", "clear", "exit", "whoami", "ver", "systeminfo",
                "date", "time", "datetime", "pwd", "path", "hostname", "vol", "cd",
                "dir", "tree", "mkdir", "md", "type", "cat", "touch", "copy", "cp",
                "move", "mv", "ren", "rename", "del", "erase", "rmdir", "rd", "echo",
                "find", "search", "where", "stat", "size", "attrib", "title", "prompt",
                "color", "calc", "random", "ipconfig", "ping", "tasklist", "taskkill",
                "shutdown", "restart", "diskusage", "trash", "restore", "history"
            ];
        }

        execute(rawInput) {
            const input = String(rawInput || "").trim();
            if (!input) return "";
            this.history.push(input);

            const redirect = input.match(/^echo\s+(.+?)\s*>\s*(.+)$/i);
            if (redirect) {
                const path = this.resolve(redirect[2]);
                this.fs.writeFile(path, redirect[1]);
                return "File written: " + path;
            }

            const parts = input.match(/(?:[^\s"]+|"[^"]*")+/g) || [];
            const command = (parts.shift() || "").toLowerCase();
            const args = parts.map(part => part.replace(/^"|"$/g, ""));
            const rest = input.slice(input.indexOf(" ") + 1);

            try {
                switch (command) {
                    case "help": case "?": return this.help();
                    case "cls": case "clear": return "__CLEAR__";
                    case "exit": return "__EXIT__";
                    case "whoami": return "LKwinSimu";
                    case "ver": return "Microsoft Windows [Version 11.0.19045.2006]";
                    case "systeminfo": return this.systemInfo();
                    case "date": return new Date().toLocaleDateString();
                    case "time": return new Date().toLocaleTimeString();
                    case "datetime": return args[0]?.toLowerCase() === "now" ? this.dateTime() : "Usage: datetime now";
                    case "pwd": case "path": return "C:\\Users\\LKwinSimu" + (this.currentPath === "/" ? "" : this.currentPath.replace(/\//g, "\\"));
                    case "hostname": return "LKwinSimu";
                    case "vol": return "Volume in drive C is LIKO";
                    case "cd": return this.changeDirectory(args[0]);
                    case "dir": return this.listDirectory(args);
                    case "tree": return this.tree(args[0] || this.currentPath);
                    case "mkdir": case "md": return this.makeDirectory(args[0]);
                    case "type": case "cat": return this.readFile(args[0]);
                    case "touch": return this.createFile(args[0]);
                    case "copy": case "cp": return this.copyFile(args[0], args[1]);
                    case "move": case "mv": return this.movePath(args[0], args[1]);
                    case "ren": case "rename": return this.renamePath(args[0], args[1]);
                    case "del": case "erase": return this.removePath(args[0], "file");
                    case "rmdir": case "rd": return this.removePath(args[0], "directory");
                    case "echo": return args.join(" ");
                    case "find": case "search": return this.search(args.join(" "));
                    case "where": return this.where(args[0]);
                    case "stat": return this.stat(args[0]);
                    case "size": return this.size(args[0]);
                    case "attrib": return this.attributes(args[0]);
                    case "title": this.windowTitle = rest || "LIKO CMD"; return "Window title set to: " + this.windowTitle;
                    case "prompt": this.promptText = rest || null; return "Prompt updated.";
                    case "color": this.color = args[0] || "default"; return "Console color scheme: " + this.color + " (simulated)";
                    case "calc": return this.calculate(args.join(" "));
                    case "random": return String(Math.floor(Math.random() * 100000));
                    case "ipconfig": return this.ipConfig();
                    case "ping": return this.ping(args[0]);
                    case "tasklist": return this.taskList();
                    case "taskkill": return "Task management is simulated. No real processes were changed.";
                    case "shutdown": return "Shutdown requested (simulation only). Your device is still running.";
                    case "restart": return "Restart requested (simulation only). The browser session was not restarted.";
                    case "diskusage": return this.diskUsage();
                    case "trash": return this.trash();
                    case "restore": return this.restore(args[0]);
                    case "history": return this.history.length ? this.history.map((item, i) => (i + 1) + "  " + item).join("\n") : "No command history.";
                    default:
                        return "'" + command + "' is not recognized as an internal or external command,\noperable program or batch file.";
                }
            } catch (error) {
                return "Error: " + error.message;
            }
        }

        help() {
            return [
                "Microsoft Windows [Version 11.0.19045.2006]",
                "LIKO CMD - 55 supported commands",
                "",
                "FILE & DIRECTORY",
                "dir [path]       cd [path]        tree [path]",
                "mkdir / md       touch            type / cat",
                "copy / cp        move / mv        ren / rename",
                "del / erase      rmdir / rd       find / search",
                "where            stat             size",
                "attrib           trash            restore <index>",
                "",
                "SYSTEM & INFO",
                "whoami           hostname         systeminfo",
                "ver              vol              date / time",
                "datetime now     path / pwd       diskusage",
                "ipconfig         ping <host>      tasklist",
                "taskkill         shutdown          restart",
                "",
                "CONSOLE & UTILITIES",
                "echo <text>      calc <math>      random",
                "title <text>     prompt <text>    color <code>",
                "history          help / ?         cls / clear",
                "exit",
                "",
                "All commands run inside the LIKO browser simulator.",
                "File operations affect only the virtual file system."
            ].join("\n");
        }

        dateTime() {
            const now = new Date();
            const jalali = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
                dateStyle: "full", timeStyle: "medium"
            }).format(now);
            return "datetime: " + now.toString() + "\nJalali datetime: " + jalali;
        }

        changeDirectory(target) {
            if (!target) return this.currentPath;
            const next = this.resolve(target);
            this.fs.list(next);
            this.currentPath = next;
            return "";
        }

        listDirectory(args) {
            const recursive = args.some(a => a.toLowerCase() === "/s");
            const target = args.find(a => a.toLowerCase() !== "/s");
            const path = this.resolve(target || ".");
            const lines = [" Directory of " + path, ""];
            let count = 0;
            const walk = (folder, depth = 0) => {
                for (const item of this.fs.list(folder)) {
                    const indent = "  ".repeat(depth);
                    if (item.type === "directory") {
                        lines.push(indent + "<DIR>          " + item.name);
                        count++;
                        if (recursive) walk(folder === "/" ? "/" + item.name : folder + "/" + item.name, depth + 1);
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
                    if (item.type === "directory") walk(folder === "/" ? "/" + item.name : folder + "/" + item.name, prefix + (last ? "    " : "│   "));
                });
            };
            walk(root);
            return lines.join("\n");
        }

        makeDirectory(name) {
            if (!name) return "Usage: mkdir <folder>";
            return "Directory created: " + this.fs.createFolder(this.resolve(name));
        }

        createFile(name) {
            if (!name) return "Usage: touch <filename>";
            return "File created: " + this.fs.writeFile(this.resolve(name), "");
        }

        readFile(name) {
            if (!name) return "Usage: type <filename>";
            return this.fs.readFile(this.resolve(name));
        }

        renamePath(source, newName) {
            if (!source || !newName) return "Usage: ren <old-name> <new-name>";
            return "Renamed: " + this.fs.rename(this.resolve(source), newName);
        }

        copyFile(source, destination) {
            if (!source || !destination) return "Usage: copy <source-file> <destination-file>";
            const from = this.resolve(source);
            const info = this.fs.getInfo(from);
            if (info.type !== "file") return "COPY currently supports files only.";
            this.fs.writeFile(this.resolve(destination), this.fs.readFile(from));
            return "        1 file(s) copied.";
        }

        movePath(source, destination) {
            if (!source || !destination) return "Usage: move <source> <destination>";
            const from = this.resolve(source);
            let to = this.resolve(destination);
            try {
                if (this.fs.getInfo(to).type === "directory") to = this.fs.normalizePath(to + "/" + from.split("/").pop());
            } catch {}
            const parent = to.slice(0, to.lastIndexOf("/")) || "/";
            const oldParent = from.slice(0, from.lastIndexOf("/")) || "/";
            if (parent !== oldParent) {
                const info = this.fs.getInfo(from);
                if (info.type !== "file") return "Moving folders between directories is not supported yet.";
                this.fs.writeFile(to, this.fs.readFile(from));
                this.fs.remove(from);
            } else {
                this.fs.rename(from, to.split("/").pop());
            }
            return "Moved: " + to;
        }

        removePath(target, expectedType) {
            if (!target) return expectedType === "directory" ? "Usage: rmdir <folder>" : "Usage: del <file>";
            const path = this.resolve(target);
            if (path === "/") return "Access denied: the virtual root cannot be removed.";
            const info = this.fs.getInfo(path);
            if (info.type !== expectedType) return expectedType === "directory" ? "The item is not a directory." : "The item is not a file. Use rmdir for folders.";
            this.fs.remove(path);
            return "Moved to Recycle Bin: " + path;
        }

        search(query) {
            if (!query) return "Usage: find <name>";
            const found = this.fs.search(query, this.currentPath);
            return found.length ? found.map(x => x.type + "  " + x.path).join("\n") : "No matching items found.";
        }

        where(name) {
            if (!name) return "Usage: where <command>";
            return this.commands.includes(name.toLowerCase()) ? name + " is an internal LIKO CMD command." : "INFO: Could not find files for the given pattern(s).";
        }

        stat(name) {
            if (!name) return "Usage: stat <path>";
            const info = this.fs.getInfo(this.resolve(name));
            return [
                "Name: " + info.name,
                "Type: " + info.type,
                "Size: " + info.size,
                "Children: " + (info.children ?? "N/A"),
                "Created: " + info.createdAt,
                "Modified: " + info.updatedAt
            ].join("\n");
        }

        size(name) {
            if (!name) return "Usage: size <file>";
            const info = this.fs.getInfo(this.resolve(name));
            return info.type === "file" ? info.size + " characters" : info.children + " item(s) in directory";
        }

        attributes(name) {
            if (!name) return "Usage: attrib <path>";
            const info = this.fs.getInfo(this.resolve(name));
            return "A                    " + info.type.toUpperCase() + "     " + info.name + " (virtual)";
        }

        calculate(expression) {
            const source = String(expression || "").replace(/\s/g, "");
            if (!source || !/^[\d.+*\/%()-]+$/.test(source)) {
                return "Usage: calc <numbers and + - * / %>";
            }

            const tokens = source.match(/\d+(?:\.\d+)?|[()+*\/%-]/g) || [];
            if (tokens.join("") !== source) return "Invalid expression.";

            let position = 0;
            const primary = () => {
                const token = tokens[position++];
                if (token === "(") {
                    const value = addSub();
                    if (tokens[position++] !== ")") throw new Error("Mismatched parentheses.");
                    return value;
                }
                if (token === "-") return -primary();
                if (token === "+") return primary();
                const number = Number(token);
                if (!Number.isFinite(number)) throw new Error("Invalid number.");
                return number;
            };
            const mulDiv = () => {
                let value = primary();
                while (["*", "/", "%"].includes(tokens[position])) {
                    const op = tokens[position++];
                    const right = primary();
                    if ((op === "/" || op === "%") && right === 0) throw new Error("Division by zero is not allowed.");
                    value = op === "*" ? value * right : op === "/" ? value / right : value % right;
                }
                return value;
            };
            const addSub = () => {
                let value = mulDiv();
                while (tokens[position] === "+" || tokens[position] === "-") {
                    const op = tokens[position++];
                    const right = mulDiv();
                    value = op === "+" ? value + right : value - right;
                }
                return value;
            };

            try {
                const result = addSub();
                if (position !== tokens.length || !Number.isFinite(result)) return "Invalid expression.";
                return String(result);
            } catch (error) {
                return error.message || "Invalid expression.";
            }
        }

        ipConfig() {
            return [
                "Windows IP Configuration (simulated)",
                "",
                "Host Name . . . . . . . . . . . : LKwinSimu",
                "Adapter . . . . . . . . . . . . : Browser Virtual Adapter",
                "IPv4 Address. . . . . . . . . . : 127.0.0.1 (simulated)",
                "Default Gateway . . . . . . . . : unavailable"
            ].join("\n");
        }

        ping(host) {
            if (!host) return "Usage: ping <host>";
            return "Pinging " + host + " (simulation)\nThis browser CMD does not send network packets.\nPing statistics: 0 packets sent to the real network.";
        }

        taskList() {
            return ["Image Name                     PID", ...this.processes.map(p => p.name.padEnd(30) + p.pid)].join("\n") +
                "\nNote: These are simulated processes, not operating-system processes.";
        }

        diskUsage() {
            const s = this.fs.getStats();
            return "Virtual drive C:\\  LIKO\nFiles: " + s.files +
                "\nDirectories: " + s.directories +
                "\nUsed: " + s.bytes + " characters\nRecycle Bin items: " + s.trashItems;
        }

        trash() {
            const items = this.fs.getTrash();
            return items.length ? items.map((x, i) => i + "  " + x.type + "  " + x.name + "  [" + x.originalPath + "]").join("\n") : "Recycle Bin is empty.";
        }

        restore(index) {
            if (index === undefined) return "Usage: restore <index> (use trash to see indexes)";
            return "Restored: " + this.fs.restoreTrash(Number(index));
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