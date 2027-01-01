(() => {
  "use strict";
  const fs = window.LIKOFileSystem;
  const host = document.querySelector(".taskbar-left");
  if (!fs || !host || document.getElementById("likoBackupButton")) return;

  const makeButton = (id, label, title, action) => {
    const button = document.createElement("button");
    button.id = id;
    button.type = "button";
    button.className = "taskbar-button";
    button.textContent = label;
    button.title = title;
    button.addEventListener("click", action);
    host.append(button);
    return button;
  };

  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".json,application/json";
  input.hidden = true;
  input.id = "likoRestorePicker";
  host.append(input);

  makeButton("likoBackupButton", "Backup", "Download a backup of the virtual LIKO file system", () => {
    try {
      const blob = new Blob([fs.exportBackup()], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "liko-filesystem-backup.json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      if (typeof toast === "function") toast("پشتیبان فایل‌سیستم دانلود شد.");
    } catch {
      if (typeof toast === "function") toast("ساخت فایل پشتیبان ناموفق بود.");
    }
  });

  makeButton("likoRestoreButton", "Restore", "Restore the virtual file system from a JSON backup", () => input.click());

  input.addEventListener("change", async () => {
    const file = input.files?.[0];
    if (!file) return;
    try {
      const raw = await file.text();
      if (!window.confirm("بازیابی، فایل‌سیستم مجازی فعلی را با نسخهٔ پشتیبان جایگزین می‌کند. ادامه می‌دهی؟")) return;
      const stats = fs.importBackup(raw);
      if (typeof toast === "function") toast("بازیابی انجام شد: " + stats.files + " فایل.");
    } catch (error) {
      if (typeof toast === "function") toast(error.message || "فایل پشتیبان قابل بازیابی نیست.");
    } finally {
      input.value = "";
    }
  });
})();