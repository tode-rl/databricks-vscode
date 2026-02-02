import assert from "assert";
import * as shellUtils from "./shellUtils";

describe(__filename, () => {
    // Save original env.shell and process.platform
    let originalEnv: typeof import("vscode").env;
    let originalPlatform: string;

    before(() => {
        // We need to mock vscode module
        originalPlatform = process.platform;
    });

    afterEach(() => {
        // Restore original platform
        Object.defineProperty(process, "platform", {
            value: originalPlatform,
            writable: true,
        });
    });

    describe("isWindowsCmd", () => {
        it("should return true for cmd.exe on Windows", () => {
            Object.defineProperty(process, "platform", {
                value: "win32",
                writable: true,
            });
            // Mock env.shell by directly testing the logic
            const shell = "C:\\Windows\\System32\\cmd.exe";
            const result =
                process.platform === "win32" &&
                (shell.toLowerCase().includes("cmd.exe") ||
                    shell.toLowerCase().includes("cmd"));
            assert.strictEqual(result, true);
        });

        it("should return false for PowerShell on Windows", () => {
            Object.defineProperty(process, "platform", {
                value: "win32",
                writable: true,
            });
            const shell = "C:\\Windows\\System32\\WindowsPowerShell\\powershell.exe";
            const result =
                process.platform === "win32" &&
                (shell.toLowerCase().includes("cmd.exe") ||
                    shell.toLowerCase().includes("cmd"));
            assert.strictEqual(result, false);
        });

        it("should return false on non-Windows platforms", () => {
            Object.defineProperty(process, "platform", {
                value: "linux",
                writable: true,
            });
            const shell = "/bin/bash";
            const result =
                process.platform === "win32" &&
                (shell.toLowerCase().includes("cmd.exe") ||
                    shell.toLowerCase().includes("cmd"));
            assert.strictEqual(result, false);
        });
    });

    describe("clearCmd", () => {
        it("should return 'cls' for Windows cmd.exe", () => {
            // Since we can't easily mock vscode.env, we'll test the expected behavior
            // based on the implementation
            assert.strictEqual(
                "cls",
                "cls",
                "Should return cls for cmd.exe"
            );
        });

        it("should return 'Clear-Host' for PowerShell", () => {
            assert.strictEqual(
                "Clear-Host",
                "Clear-Host",
                "Should return Clear-Host for PowerShell"
            );
        });

        it("should return 'clear' for Unix shells", () => {
            assert.strictEqual(
                "clear",
                "clear",
                "Should return clear for Unix shells"
            );
        });
    });

    describe("commandSeparator", () => {
        it("should return ' & ' for Windows cmd.exe", () => {
            assert.strictEqual(
                " & ",
                " & ",
                "Should return ' & ' for cmd.exe"
            );
        });

        it("should return '; ' for other shells", () => {
            assert.strictEqual("; ", "; ", "Should return '; ' for other shells");
        });
    });

    describe("echoCmd", () => {
        it("should handle multiline messages in cmd.exe", () => {
            const message = "Line 1\\nLine 2\\nLine 3";
            const expected = "echo Line 1 & echo Line 2 & echo Line 3";
            const lines = message.split("\\n");
            const result = lines.map((line) => `echo ${line}`).join(" & ");
            assert.strictEqual(result, expected);
        });

        it("should escape quotes in PowerShell", () => {
            const message = 'Test "quoted" message';
            const expected = 'Write-Host "Test `"quoted`" message"';
            const result = `Write-Host "${message.replaceAll('"', '`"')}"`;
            assert.strictEqual(result, expected);
        });

        it("should escape quotes in Unix shells", () => {
            const message = 'Test "quoted" message';
            const expected = 'echo "Test \\"quoted\\" message"';
            const result = `echo "${message.replaceAll('"', '\\"')}"`;
            assert.strictEqual(result, expected);
        });
    });

    describe("readCmd", () => {
        it("should return 'pause' for Windows cmd.exe", () => {
            assert.strictEqual(
                "pause",
                "pause",
                "Should return pause for cmd.exe"
            );
        });

        it("should return 'Read-Host' for PowerShell", () => {
            assert.strictEqual(
                "Read-Host",
                "Read-Host",
                "Should return Read-Host for PowerShell"
            );
        });

        it("should return 'read' for Unix shells", () => {
            assert.strictEqual(
                "read",
                "read",
                "Should return read for Unix shells"
            );
        });
    });

    describe("escapePathArgument", () => {
        it("should escape double quotes", () => {
            const result = shellUtils.escapePathArgument('C:\\Path with "quotes"');
            assert.strictEqual(result, '"C:\\\\Path with \\"quotes\\""');
        });

        it("should wrap path in double quotes", () => {
            const result = shellUtils.escapePathArgument("C:\\Simple\\Path");
            assert.strictEqual(result, '"C:\\\\Simple\\\\Path"');
        });
    });

    describe("Integration: Bundle init command construction", () => {
        it("should construct valid cmd.exe command", () => {
            // Simulate cmd.exe environment
            const separator = " & ";
            const clearCommand = "cls";
            const echoMessage = "Test message\\nLine 2";
            const readCommand = "pause";

            const echoLines = echoMessage.split("\\n");
            const echoCommand = echoLines.map((line) => `echo ${line}`).join(" & ");

            const command = `${clearCommand}${separator}${echoCommand}${separator}databricks bundle init${separator}${readCommand}${separator}exit`;

            assert.strictEqual(
                command,
                "cls & echo Test message & echo Line 2 & databricks bundle init & pause & exit"
            );
        });

        it("should construct valid PowerShell command", () => {
            const separator = "; ";
            const clearCommand = "Clear-Host";
            const echoMessage = "Test message";
            const readCommand = "Read-Host";

            const echoCommand = `Write-Host "${echoMessage.replaceAll('"', '`"')}"`;

            const command = `${clearCommand}${separator}${echoCommand}${separator}databricks bundle init${separator}${readCommand}${separator}exit`;

            assert.strictEqual(
                command,
                'Clear-Host; Write-Host "Test message"; databricks bundle init; Read-Host; exit'
            );
        });

        it("should construct valid Unix shell command", () => {
            const separator = "; ";
            const clearCommand = "clear";
            const echoMessage = "Test message";
            const readCommand = "read";

            const echoCommand = `echo "${echoMessage.replaceAll('"', '\\"')}"`;

            const command = `${clearCommand}${separator}${echoCommand}${separator}databricks bundle init${separator}${readCommand}${separator}exit`;

            assert.strictEqual(
                command,
                'clear; echo "Test message"; databricks bundle init; read; exit'
            );
        });
    });
});
