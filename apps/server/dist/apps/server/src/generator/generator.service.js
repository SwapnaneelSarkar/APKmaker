"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.GeneratorService = void 0;
const common_1 = require("@nestjs/common");
const Handlebars = __importStar(require("handlebars"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
let GeneratorService = class GeneratorService {
    templatesPath = path.join(__dirname, '..', 'templates', 'flutter');
    async generateProject(spec, outputPath) {
        if (!fs.existsSync(outputPath)) {
            fs.mkdirSync(outputPath, { recursive: true });
        }
        const mainTemplate = this.loadTemplate('base_main.dart.hbs');
        const mainContent = mainTemplate({
            ...spec,
            jsonSpec: JSON.stringify(spec),
        });
        this.writeFile(path.join(outputPath, 'lib', 'main.dart'), mainContent);
        const pubspecTemplate = this.loadTemplate('pubspec.yaml.hbs');
        const pubspecContent = pubspecTemplate(spec);
        this.writeFile(path.join(outputPath, 'pubspec.yaml'), pubspecContent);
    }
    generateScreen(screen, spec, outputPath) {
        const screenPath = path.join(outputPath, 'lib', 'screens', `${screen.id}.dart`);
        if (!fs.existsSync(path.dirname(screenPath))) {
            fs.mkdirSync(path.dirname(screenPath), { recursive: true });
        }
        const content = `
import 'package:flutter/material.dart';

class ${screen.name}Screen extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('${screen.name}')),
      body: Center(child: Text('Welcome to ${screen.name}')),
    );
  }
}
    `;
        this.writeFile(screenPath, content);
    }
    loadTemplate(name) {
        const content = fs.readFileSync(path.join(this.templatesPath, name), 'utf-8');
        return Handlebars.compile(content);
    }
    writeFile(filePath, content) {
        const dir = path.dirname(filePath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(filePath, content);
    }
};
exports.GeneratorService = GeneratorService;
exports.GeneratorService = GeneratorService = __decorate([
    (0, common_1.Injectable)()
], GeneratorService);
//# sourceMappingURL=generator.service.js.map