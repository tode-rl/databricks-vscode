import assert from "assert";
import * as vscode from "vscode";
import {
    clearCmd,
    echoCmd,
    commandSeparator,
    readCmd,
    isWindowsCmd,
    isPowershell,
} from "./shellUtils";

describe(__filename, () => {
    describe("Shell detection and command generation", () => {
        let originalEnv: typeof vscode.env;
        let originalPlatform: NodeJS.Platform;

        before(() => {
            originalEnv = vscode.env;
            originalPlatform = process.platform;
        });

        afterEach(() => {
            // Restore original values
            Object.defineProperty(vscode, "env", {
                value: originalEnv,
                writable: true,
            });
            Object.defineProperty(process, "platform", {
                value: originalPlatform,
                writable: true,
            });
        });

        it("should detect PowerShell", () => {
            Object.defineProperty(vscode, "env", {
                value: {shell: "C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe"},
                writable: true,
            });
            assert.strictEqual(isPowershell(), true);
        });

        it("should detect Windows cmd.exe", () => {
            Object.defineProperty(vscode, "env", {
                value: {shell: "C:\\Windows\\System32\\cmd.exe"},
                writable: true,
            });
            Object.defineProperty(process, "platform", {
                value: "win32",
                writable: true,
            });
            assert.strictEqual(isWindowsCmd(), true);
        });

        it("should not detect cmd.exe on non-Windows platforms", () => {
            Object.defineProperty(vscode, "env", {
                value: {shell: "/bin/bash"},
                writable: true,
            });
            Object.defineProperty(process, "platform", {
                value: "linux",
                writable: true,
            });
            assert.strictEqual(isWindowsCmd(), false);
        });

        it("should generate correct clear command for PowerShell", () => {
            Object.defineProperty(vscode, "env", {
                value: {shell: "powershell.exe"},
                writable: true,
            });
            assert.strictEqual(clearCmd(), "Clear-Host");
        });

        it("should generate correct clear command for cmd.exe", () => {
            Object.defineProperty(vscode, "env", {
                value: {shell: "cmd.exe"},
                writable: true,
            });
            Object.defineProperty(process, "platform", {
                value: "win32",
                writable: true,
            });
            assert.strictEqual(clearCmd(), "cls");
        });

        it("should generate correct clear command for Unix shells", () => {
            Object.defineProperty(vscode, "env", {
                value: {shell: "/bin/bash"},
                writable: true,
            });
            Object.defineProperty(process, "platform", {
                value: "linux",
                writable: true,
            });
            assert.strictEqual(clearCmd(), "clear");
        });

        it("should generate correct read command for PowerShell", () => {
            Object.defineProperty(vscode, "env", {
                value: {shell: "powershell.exe"},
                writable: true,
            });
            assert.strictEqual(readCmd(), "Read-Host");
        });

        it("should generate correct read command for cmd.exe", () => {
            Object.defineProperty(vscode, "env", {
                value: {shell: "cmd.exe"},
                writable: true,
            });
            Object.defineProperty(process, "platform", {
                value: "win32",
                writable: true,
            });
            assert.strictEqual(readCmd(), "pause");
        });

        it("should generate correct read command for Unix shells", () => {
            Object.defineProperty(vscode, "env", {
                value: {shell: "/bin/bash"},
                writable: true,
            });
            Object.defineProperty(process, "platform", {
                value: "linux",
                writable: true,
            });
            assert.strictEqual(readCmd(), "read");
        });

        it("should generate correct echo command for PowerShell", () => {
            Object.defineProperty(vscode, "env", {
                value: {shell: "powershell.exe"},
                writable: true,
            });
            assert.strictEqual(
                echoCmd('Test "message"'),
                'Write-Host "Test `"message`""'
            );
        });

        it("should generate correct echo command for cmd.exe", () => {
            Object.defineProperty(vscode, "env", {
                value: {shell: "cmd.exe"},
                writable: true,
            });
            Object.defineProperty(process, "platform", {
                value: "win32",
                writable: true,
            });
            assert.strictEqual(echoCmd('Test "message"'), 'echo Test "message"');
        });

        it("should generate correct echo command for Unix shells", () => {
            Object.defineProperty(vscode, "env", {
                value: {shell: "/bin/bash"},
                writable: true,
            });
            Object.defineProperty(process, "platform", {
                value: "linux",
                writable: true,
            });
            assert.strictEqual(
                echoCmd('Test "message"'),
                'echo "Test \\"message\\""'
            );
        });

        it("should generate correct command separator for cmd.exe", () => {
            Object.defineProperty(vscode, "env", {
                value: {shell: "cmd.exe"},
                writable: true,
            });
            Object.defineProperty(process, "platform", {
                value: "win32",
                writable: true,
            });
            assert.strictEqual(commandSeparator(), " & ");
        });

        it("should generate correct command separator for Unix shells", () => {
            Object.defineProperty(vscode, "env", {
                value: {shell: "/bin/bash"},
                writable: true,
            });
            Object.defineProperty(process, "platform", {
                value: "linux",
                writable: true,
            });
            assert.strictEqual(commandSeparator(), "; ");
        });

        it("should generate correct command separator for PowerShell", () => {
            Object.defineProperty(vscode, "env", {
                value: {shell: "powershell.exe"},
                writable: true,
            });
            assert.strictEqual(commandSeparator(), "; ");
        });
    });
});
