export interface AppSpec {
    id: string;
    name: string;
    packageName: string;
    version: string;
    description: string;
    theme: {
        primaryColor: string;
        secondaryColor: string;
        mode: 'light' | 'dark' | 'system';
        font: string;
    };
    navigation: {
        type: 'bottom_nav' | 'drawer' | 'tabs';
        items: NavItem[];
    };
    features: Feature[];
    screens: ScreenSpec[];
    infrastructure: {
        firebase?: boolean;
        analytics?: boolean;
        auth?: AuthSpec;
    };
}
export interface NavItem {
    label: string;
    icon: string;
    screenId: string;
}
export interface Feature {
    type: 'ecommerce' | 'social' | 'booking' | 'dashboard' | 'custom';
    config: any;
}
export interface ScreenSpec {
    id: string;
    name: string;
    layout: 'list' | 'grid' | 'form' | 'details' | 'custom';
    components: ComponentSpec[];
}
export interface ComponentSpec {
    type: 'text' | 'button' | 'image' | 'input' | 'card' | 'list_item';
    props: any;
}
export interface AuthSpec {
    provider: 'email' | 'google' | 'firebase';
    required: boolean;
}
