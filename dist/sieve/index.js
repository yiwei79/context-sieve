#!/usr/bin/env node
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const processor_1 = require("./processor");
const injector_1 = require("./injector");
const watcher_1 = require("./watcher");
const messenger_1 = require("./messenger");
const ledger_1 = require("./ledger");
const chalk_1 = __importDefault(require("chalk"));
const path_1 = __importDefault(require("path"));
console.log(chalk_1.default.blue('Context-Sieve Daemon Started...'));
const engine = new processor_1.SieveEngine();
const ledger = new ledger_1.Ledger('.sieve/memory.jsonl');
const messenger = new messenger_1.Messenger((rule, id) => {
    console.log(chalk_1.default.green(`✔ RULE EXTRACTED [${id}]: ${rule}`));
    ledger.updateRule(id, rule, 'approved');
    injector_1.Injector.injectFromLedger(ledger.getAll());
    injector_1.Injector.clearReflectionPrompt();
    engine.reset();
    console.log(chalk_1.default.yellow(`✔ Injected updated rules and cleared prompt.`));
});
// Use .gemini/logs in the current working directory
const logDir = path_1.default.resolve(process.cwd(), '.gemini/logs');
const watcher = new watcher_1.Watcher(logDir);
console.log(chalk_1.default.gray(`Watching logs in: ${logDir}`));
watcher.start((line) => {
    console.log(chalk_1.default.gray(`[LOG]: ${line}`));
    // 1. Pass every line to messenger for rule extraction detection
    messenger.handleLine(line);
    // 2. Ingest line into engine for breakthrough detection
    const signal = engine.ingest(line);
    if (signal === 'ARC_DETECTED') {
        console.log(chalk_1.default.green('✔ SUCCESS-AFTER-FAILURE ARC DETECTED!'));
        // Add a pending entry to the ledger
        const entry = ledger.add({ rule: '[Awaiting Reflection...]' });
        // Request reflection via messenger
        messenger.requestReflection(entry.id);
        // Update ephemeral block with the prompt
        injector_1.Injector.setReflectionPrompt(messenger.getPrompt(entry.id));
        injector_1.Injector.injectFromLedger(ledger.getAll());
        console.log(chalk_1.default.yellow(`✔ Reflection requested [ID: ${entry.id}] and prompt injected.`));
    }
});
// Ensure cleanup on exit
process.on('SIGINT', () => {
    console.log(chalk_1.default.blue('\nContext-Sieve Daemon Stopping...'));
    watcher.stop();
    process.exit();
});
process.on('SIGTERM', () => {
    watcher.stop();
    process.exit();
});
