import {env} from "vscode";

export function isPowershell() {
    return env.shell.toLowerCase().includes("powershell");
}

export function isWindowsCmd() {
    const shell = env.shell.toLowerCase();
    return (
        process.platform === "win32" &&
        (shell.includes("cmd.exe") || shell.includes("cmd"))
    );
}

export function clearCmd() {
    if (isWindowsCmd()) {
        return "cls";
    }
    if (isPowershell()) {
        return "Clear-Host";
    }
    return "clear";
}

export function readCmd() {
    if (isWindowsCmd()) {
        return "pause";
    }
    if (isPowershell()) {
        return "Read-Host";
    }
    return "read";
}

export function commandSeparator() {
    if (isWindowsCmd()) {
        return " & ";
    }
    return "; ";
}

export function echoCmd(message: string) {
    if (isWindowsCmd()) {
        // In cmd.exe, echo doesn't interpret escape sequences like \n
        // We need to use multiple echo commands for multiple lines
        const lines = message.split("\\n");
        return lines.map((line) => `echo ${line}`).join(" & ");
    }
    if (isPowershell()) {
        return `Write-Host "${message.replaceAll('"', '`"')}"`;
    }
    return `echo "${message.replaceAll('"', '\\"')}"`;
}

export function escapeExecutableForTerminal(exe: string): string {
    if (isPowershell()) {
        return `& "${exe}"`;
    }
    return `"${exe}"`;
}

export function escapePathArgument(arg: string): string {
    return `"${arg.replaceAll('"', '\\"')}"`;
}
