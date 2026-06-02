import { Injectable } from '@nestjs/common';
import { AppSpec } from 'shared';
import * as Handlebars from 'handlebars';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class GeneratorService {
  private templatesPath = path.join(__dirname, '..', 'templates', 'flutter');

  async generateProject(spec: AppSpec, outputPath: string): Promise<void> {
    if (!fs.existsSync(outputPath)) {
      fs.mkdirSync(outputPath, { recursive: true });
    }

    // Generate main.dart
    const mainTemplate = this.loadTemplate('base_main.dart.hbs');
    const mainContent = mainTemplate({
      ...spec,
      jsonSpec: JSON.stringify(spec),
    });
    this.writeFile(path.join(outputPath, 'lib', 'main.dart'), mainContent);

    // Generate pubspec.yaml
    const pubspecTemplate = this.loadTemplate('pubspec.yaml.hbs');
    const pubspecContent = pubspecTemplate(spec);
    this.writeFile(path.join(outputPath, 'pubspec.yaml'), pubspecContent);
  }

  private generateScreen(screen: any, spec: AppSpec, outputPath: string) {
    const screenPath = path.join(outputPath, 'lib', 'screens', `${screen.id}.dart`);
    if (!fs.existsSync(path.dirname(screenPath))) {
      fs.mkdirSync(path.dirname(screenPath), { recursive: true });
    }
    
    // Mocking screen generation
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

  private loadTemplate(name: string): Handlebars.TemplateDelegate {
    const content = fs.readFileSync(path.join(this.templatesPath, name), 'utf-8');
    return Handlebars.compile(content);
  }

  private writeFile(filePath: string, content: string) {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(filePath, content);
  }
}
