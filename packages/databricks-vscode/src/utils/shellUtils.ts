import {env} from "vscode";

export function isPowershell() {
    return env.shell.toLowerCase().includes("powershell");
}

export function isWindowsCmd() {
    const shell = env.shell.toLowerCase();
    return process.platform === "win32" && !shell.includes("powershell") && !shell.includes("bash") && !shell.includes("sh");
}

export function readCmd() {
    if (isPowershell()) {
        return "Read-Host";
    }
    if (isWindowsCmd()) {
        return "pause";
    }
    return "read";
}

export function clearCmd() {
    if (isPowershell()) {
        return "Clear-Host";
    }
    if (isWindowsCmd()) {
        return "cls";
    }
    return "clear";
}

export function echoCmd(message: string) {
    if (isPowershell()) {
        return `Write-Host "${message.replaceAll('"', '`"')}"`;
    }
    if (isWindowsCmd()) {
        return `echo ${message}`;
    }
    return `echo "${message.replaceAll('"', '\\"')}"`;
}

export function commandSeparator() {
    if (isWindowsCmd()) {
        return " & ";
    }
    return "; ";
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
