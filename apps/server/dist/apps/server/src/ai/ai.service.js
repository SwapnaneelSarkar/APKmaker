"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let AIService = class AIService {
    configService;
    apiKey;
    constructor(configService) {
        this.configService = configService;
        this.apiKey = this.configService.get('GROQ_API_KEY');
    }
    async callGroq(systemPrompt, userPrompt) {
        if (!this.apiKey) {
            throw new Error('GROQ_API_KEY is not configured');
        }
        const url = 'https://api.groq.com/openai/v1/chat/completions';
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.apiKey}`,
            },
            body: JSON.stringify({
                model: 'llama-3.3-70b-versatile',
                messages: [
                    {
                        role: 'system',
                        content: systemPrompt,
                    },
                    {
                        role: 'user',
                        content: userPrompt,
                    },
                ],
                response_format: {
                    type: 'json_object',
                },
                temperature: 0.2,
            }),
        });
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Groq API error: ${response.statusText} - ${errorText}`);
        }
        const responseData = await response.json();
        const contentText = responseData.choices?.[0]?.message?.content;
        if (!contentText) {
            throw new Error('Empty response from Groq');
        }
        return contentText;
    }
    cleanJsonText(text) {
        return text.replace(/```json/g, '').replace(/```/g, '').trim();
    }
    getFallbackQuestions(prompt) {
        const isEcommerce = prompt.toLowerCase().includes('shop') || prompt.toLowerCase().includes('store') || prompt.toLowerCase().includes('delivery') || prompt.toLowerCase().includes('sell');
        const isSocial = prompt.toLowerCase().includes('social') || prompt.toLowerCase().includes('chat') || prompt.toLowerCase().includes('feed');
        if (isEcommerce) {
            return [
                { id: 'q_theme', question: 'What is your preferred color theme preference?', options: ['Modern Dark', 'Minimalist Light', 'Vibrant Colorful'] },
                { id: 'q_payment', question: 'Which payment provider do you want to integrate?', options: ['Stripe', 'PayPal', 'Razorpay'] },
                { id: 'q_products', question: 'What type of products will you sell?', options: ['Physical goods', 'Digital downloads', 'Services'] }
            ];
        }
        else if (isSocial) {
            return [
                { id: 'q_theme', question: 'What is your preferred color theme preference?', options: ['Modern Dark', 'Minimalist Light', 'Vibrant Colorful'] },
                { id: 'q_features', question: 'What is the primary social feature needed?', options: ['Photo sharing feed', 'Real-time group chat', 'Direct messaging'] },
                { id: 'q_auth', question: 'Do you require social login?', options: ['Google Login', 'Email/Password Only', 'Guest Mode Available'] }
            ];
        }
        else {
            return [
                { id: 'q_theme', question: 'What is your preferred color theme preference?', options: ['Modern Dark', 'Minimalist Light', 'Vibrant Colorful'] },
                { id: 'q_layout', question: 'What navigation layout style do you prefer?', options: ['Bottom Tab Navigation', 'Side Navigation Drawer', 'Top Tab Bar'] },
                { id: 'q_purpose', question: 'What is the primary goal of this app?', options: ['Display information/portfolio', 'Collect user enquiries/form', 'Standard dashboard stats'] }
            ];
        }
    }
    getFallbackSpec(prompt, answers) {
        const themeAns = answers['q_theme'] || 'Modern Dark';
        const primaryColor = themeAns.includes('Dark') ? '#0F172A' : themeAns.includes('Light') ? '#F8FAFC' : '#6366F1';
        const secondaryColor = themeAns.includes('Dark') ? '#38BDF8' : themeAns.includes('Light') ? '#0F172A' : '#EC4899';
        const mode = themeAns.includes('Dark') ? 'dark' : 'light';
        return {
            id: Math.random().toString(36).substring(7),
            name: 'Custom Mobile App',
            packageName: 'com.custom.app',
            version: '1.0.0',
            description: prompt,
            theme: {
                primaryColor,
                secondaryColor,
                mode: mode,
                font: 'Roboto',
            },
            navigation: {
                type: 'bottom_nav',
                items: [
                    { label: 'Home', icon: 'home', screenId: 'home' },
                    { label: 'Explore', icon: 'search', screenId: 'explore' },
                    { label: 'Contact', icon: 'email', screenId: 'contact' },
                ],
            },
            features: [],
            screens: [
                {
                    id: 'home',
                    name: 'Home',
                    layout: 'custom',
                    components: [
                        { type: 'text', props: { content: 'Welcome to your custom app!', style: 'heading' } },
                        { type: 'card', props: { title: 'Dashboard', subtitle: 'Explore your tailored options below.', buttonText: 'Get Started' } }
                    ],
                },
                {
                    id: 'explore',
                    name: 'Explore',
                    layout: 'list',
                    components: [
                        { type: 'text', props: { content: 'Find what you need', style: 'title' } },
                        { type: 'list_item', props: { title: 'Featured Item 1', subtitle: 'Premium option description', icon: 'star' } },
                        { type: 'list_item', props: { title: 'Featured Item 2', subtitle: 'Standard option description', icon: 'favorite' } }
                    ]
                },
                {
                    id: 'contact',
                    name: 'Contact',
                    layout: 'form',
                    components: [
                        { type: 'text', props: { content: 'Send a Message', style: 'title' } },
                        { type: 'input', props: { label: 'Name', placeholder: 'Enter your name' } },
                        { type: 'input', props: { label: 'Email', placeholder: 'Enter your email' } },
                        { type: 'button', props: { text: 'Submit Enquiry', action: 'submit' } }
                    ]
                }
            ],
            infrastructure: {}
        };
    }
    async analyzePrompt(prompt) {
        return {
            intent: 'custom',
            suggestedFeatures: [],
            missingInfo: ['clarification'],
        };
    }
    async generateQuestions(prompt, missingInfo) {
        if (!this.apiKey) {
            console.warn('⚠️ GROQ_API_KEY is not defined. Falling back to rule-based offline questions.');
            return this.getFallbackQuestions(prompt);
        }
        try {
            const systemPrompt = `
You are a expert mobile app architect. The user wants to build a mobile app described as:
"${prompt}"

Your task is to generate 3 to 5 targeted multiple-choice clarification questions to help design this specific app (e.g. style, layout, main features, primary colors).
Return the result strictly as a JSON object with a "questions" key containing the array of MCQQuestion objects. Do not include markdown code blocks or any text other than the JSON itself.
Format:
{
  "questions": [
    {
      "id": "unique_question_id",
      "question": "Clarifying question text?",
      "options": ["Option A", "Option B", "Option C"]
    }
  ]
}
`;
            const jsonText = await this.callGroq(systemPrompt, prompt);
            const cleanJson = this.cleanJsonText(jsonText);
            const parsed = JSON.parse(cleanJson);
            return parsed.questions || [];
        }
        catch (e) {
            console.error('Failed to generate dynamic questions, falling back:', e);
            return this.getFallbackQuestions(prompt);
        }
    }
    async generateSpec(prompt, answers) {
        if (!this.apiKey) {
            console.warn('⚠️ GROQ_API_KEY is not defined. Falling back to rule-based offline spec.');
            return this.getFallbackSpec(prompt, answers);
        }
        try {
            const systemPrompt = `
You are an expert mobile app developer. Given the user's initial app request:
"${prompt}"

And their answers to the clarification questions:
${JSON.stringify(answers, null, 2)}

Generate a complete, fully-detailed JSON matching the following TypeScript interfaces. Do not include markdown code blocks or any other text than the JSON itself.

TypeScript Interfaces:
export interface AppSpec {
  id: string; // Random string
  name: string; // Clean app name (valid Dart name, e.g. "My Delivery App")
  packageName: string; // valid android package name, e.g. "com.example.mydelivery"
  version: string; // "1.0.0"
  description: string;
  theme: {
    primaryColor: string; // Hex code starting with #, e.g. "#6200EE"
    secondaryColor: string; // Hex code starting with #
    mode: 'light' | 'dark';
    font: string;
  };
  navigation: {
    type: 'bottom_nav';
    items: { label: string; icon: string; screenId: string }[]; // dynamic nav items (e.g. Home, Explore, Profile, Cart, Contact)
  };
  screens: {
    id: string;
    name: string;
    layout: 'list' | 'grid' | 'form' | 'details' | 'custom'; // custom is used for dashboard/landing pages
    components: {
      type: 'text' | 'button' | 'image' | 'input' | 'card' | 'list_item';
      props: any; // Renders dynamically based on layout
    }[];
  }[];
}

Instructions for Layout components:
- 'custom' (Dashboard/Home): Use components like:
  - 'text' (props: { content: "Header text", style: "heading" })
  - 'card' (props: { title: "Category Card", subtitle: "Card sub", buttonText: "Click Me" })
  - 'image' (props: { url: "https://images.unsplash.com/photo-...", height: 180 })
- 'list' or 'grid':
  - 'list_item' or 'card' components containing mock item data (e.g. title, subtitle, image/icon, price/rating if relevant) so that the list is rich and fully populated with real-looking data!
- 'form':
  - 'input' (props: { label: "Full Name", placeholder: "John Doe" })
  - 'button' (props: { text: "Submit Order", action: "submit" })
- 'details':
  - 'image' (props: { url: "...", height: 250 })
  - 'text' (props: { content: "Main details about the selected item...", style: "body" })

Generate a highly detailed, professional, functional layout structure.
`;
            const jsonText = await this.callGroq(systemPrompt, `Initial request: ${prompt}\nAnswers: ${JSON.stringify(answers)}`);
            const cleanJson = this.cleanJsonText(jsonText);
            const spec = JSON.parse(cleanJson);
            spec.name = spec.name || 'My App';
            spec.packageName = spec.packageName || 'com.example.myapp';
            spec.packageName = spec.packageName.toLowerCase().replace(/[^a-z0-9.]/g, '');
            return spec;
        }
        catch (e) {
            console.error('Failed to generate dynamic spec, falling back:', e);
            return this.getFallbackSpec(prompt, answers);
        }
    }
};
exports.AIService = AIService;
exports.AIService = AIService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], AIService);
//# sourceMappingURL=ai.service.js.map