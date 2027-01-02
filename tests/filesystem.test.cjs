const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function bootFileSystem(options = {}) {
  const store = new Map();
  const localStorage = {
    getItem: key => store.has(key) ? store.get(key) : null,
    setItem: (key, value) => {
      if (options.failWrites) throw new Error("Storage quota exceeded");
      store.set(key, String(value));
    }
  };
  const window = {};
  vm.runInNewContext(fs.readFileSync("filesystem.js", "utf8"), {
    window, localStorage, console, Date, Math, JSON, Object, String, Error
  });
  return window.LIKOFileSystem;
}

test("virtual filesystem backup restores files and folders", () => {
  const api = bootFileSystem();
  api.createFolder("/Documents/Projects");
  api.writeFile("/Documents/Projects/demo.txt", "hello LIKO");
  const backup = api.exportBackup();
  api.writeFile("/Documents/Projects/demo.txt", "changed");
  api.importBackup(backup);
  assert.equal(api.readFile("/Documents/Projects/demo.txt"), "hello LIKO");
});

test("virtual filesystem rejects invalid backup data", () => {
  const api = bootFileSystem();
  assert.throws(() => api.importBackup('{"kind":"not-a-backup"}'));
});

test("virtual filesystem rejects malformed recycle-bin entries", () => {
  const api = bootFileSystem();
  const backup = JSON.parse(api.exportBackup());
  backup.state.trash.push({ deletedAt: "now", originalPath: "/bad.txt", node: { type: "file" } });
  assert.throws(() => api.importBackup(backup));
});


test("failed backup restore keeps the current filesystem unchanged", () => {
  const options = { failWrites: false };
  const api = bootFileSystem(options);
  api.writeFile("/Documents/current.txt", "keep this file");
  const backup = JSON.parse(api.exportBackup());
  backup.state.root.children.Documents.children["current.txt"].content = "replacement";
  backup.state.root.children.Documents.children["current.txt"].size = "replacement".length;

  options.failWrites = true;
  assert.throws(() => api.importBackup(backup), /ذخیره‌سازی فایل‌سیستم انجام نشد/);
  assert.equal(api.readFile("/Documents/current.txt"), "keep this file");
});
