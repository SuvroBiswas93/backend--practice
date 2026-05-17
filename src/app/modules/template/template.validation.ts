export interface Template {
    id: number;
    name: string;
}

export interface CreateTemplateInput {
    template_id: number;
    name: string;
    version: string;
    storage_path: string;
}

// {
//   "template_id": "tpl_8829_x",
//   "name": "Enterprise_Dark_Mode",
//   "version": "2.1.0",
//   "storage_path": "s3://assets/templates/tpl_8829_x.zip",
//   "config": {
//     "primary_color": "#000000",
//     "font_family": "Inter, sans-serif",
//     "responsive": true
//   }
// }


// anon key = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ4bGZtZHN5dWhhb29tZGdwa3VuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkwMjY4NTQsImV4cCI6MjA5NDYwMjg1NH0.Ky0OIn5MCyGkBJXsfpub5Q4FWoNY3rIBFJt6ttoHiW8
// project url = https://vxlfmdsyuhaoomdgpkun.supabase.co