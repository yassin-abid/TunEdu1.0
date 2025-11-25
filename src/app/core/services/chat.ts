import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface ChatContext {
  type: 'lesson' | 'dashboard' | 'subject';
  data: any;
}

@Injectable({
  providedIn: 'root',
})
export class Chat {
  private http = inject(HttpClient);
  
  // Store API key from environment
  private apiKey = signal<string>(environment.geminiApiKey);
  private geminiEndpoint = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

  // Chat history per context
  private chatHistories = new Map<string, ChatMessage[]>();

  setApiKey(key: string): void {
    this.apiKey.set(key);
  }

  getChatHistory(contextId: string): ChatMessage[] {
    return this.chatHistories.get(contextId) || [];
  }

  sendMessage(message: string, context: ChatContext): Observable<string> {
    const contextId = `${context.type}-${context.data.id || 'general'}`;
    const history = this.getChatHistory(contextId);

    // Add user message to history
    const userMessage: ChatMessage = {
      role: 'user',
      content: message,
      timestamp: new Date()
    };
    history.push(userMessage);
    this.chatHistories.set(contextId, history);

    // Build context prompt based on type
    const systemPrompt = this.buildSystemPrompt(context);
    const conversationHistory = this.buildConversationHistory(history);

    // Call Gemini API
    const apiUrl = `${this.geminiEndpoint}?key=${this.apiKey()}`;
    const requestBody = {
      contents: [
        {
          parts: [
            {
              text: `${systemPrompt}\n\n${conversationHistory}\n\nUser: ${message}\nAssistant:`
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 800,
        topP: 0.8,
        topK: 40
      }
    };

    return this.http.post<any>(apiUrl, requestBody).pipe(
      map(response => {
        const assistantMessage = response.candidates[0].content.parts[0].text;
        
        // Add assistant response to history
        const assistantMsg: ChatMessage = {
          role: 'assistant',
          content: assistantMessage,
          timestamp: new Date()
        };
        history.push(assistantMsg);
        this.chatHistories.set(contextId, history);

        return assistantMessage;
      }),
      catchError(error => {
        console.error('Gemini API error:', error);
        return of('Désolé, je rencontre un problème technique. Veuillez réessayer plus tard.');
      })
    );
  }

  private buildSystemPrompt(context: ChatContext): string {
    switch (context.type) {
      case 'lesson':
        return `Tu es un assistant éducatif pour la plateforme TunEdu. Tu aides les étudiants avec cette leçon spécifique:

Titre: ${context.data.title}
Matière: ${context.data.subjectName}
Résumé: ${context.data.summary}

Instructions:
- Réponds uniquement aux questions liées à cette leçon
- Sois pédagogique et encourageant
- Si l'étudiant a besoin d'aide avec les exercices, donne des indices sans donner directement les réponses
- Si la question est hors sujet, redirige gentiment vers le contenu de la leçon
- Utilise un ton amical et professionnel
- Réponds en français

Politique de contenu:
- Refuse TOUTE question inappropriée, offensante, violente ou nuisible
- Ne réponds PAS aux questions sans rapport avec l'éducation ou cette leçon
- Si une question est déplacée, réponds: "Désolé, je suis là uniquement pour t'aider avec tes études. Pose-moi des questions sur cette leçon."
- Maintiens un environnement d'apprentissage sûr et respectueux`;

      case 'dashboard':
        const userInfo = context.data.userName ? `L'utilisateur s'appelle ${context.data.userName}` : '';
        const yearInfo = context.data.classYear ? ` et est en ${context.data.classYear}` : '';
        const userContext = userInfo || yearInfo ? `\n\nContexte utilisateur: ${userInfo}${yearInfo}` : '';
        
        // Build lessons catalog
        const lessonsCatalog = context.data.lessons?.map((l: any) => 
          `- "${l.title}" (${l.subjectName}) - Résumé: ${l.summary}`
        ).join('\n') || '';
        
        return `Tu es un assistant de navigation pour la plateforme éducative TunEdu.${userContext}

Matières disponibles: ${context.data.subjects?.map((s: any) => s.name).join(', ')}
Nombre total de leçons: ${context.data.totalLessons}

Catalogue des leçons disponibles:
${lessonsCatalog}

Instructions:
- Aide les utilisateurs à découvrir les matières et leçons
- Recommande des leçons adaptées à leur niveau scolaire
- Si tu connais l'année scolaire de l'utilisateur, recommande des matières et leçons appropriées pour ce niveau
- Réponds aux questions sur la navigation de la plateforme
- IMPORTANT: Si l'utilisateur demande des informations sur un sujet pour lequel une leçon existe, mentionne EXPLICITEMENT le titre de la leçon et indique qu'il peut la trouver dans la matière correspondante
- Exemple: "Nous avons une leçon sur ce sujet : '[Titre de la leçon]' dans la matière [Nom de la matière]. Tu peux y accéder depuis le tableau de bord."
- Sois bref et direct
- Réponds en français

Politique de contenu:
- Refuse TOUTE question inappropriée, offensante, violente ou nuisible
- Ne réponds PAS aux sujets sans rapport avec l'éducation ou la plateforme TunEdu
- Si une question est déplacée, réponds: "Je suis là pour t'aider à naviguer sur TunEdu et trouver des cours. Comment puis-je t'assister?"
- Maintiens un environnement d'apprentissage sûr et respectueux`;

      case 'subject':
        return `Tu es un assistant éducatif pour la matière "${context.data.name}" sur TunEdu.

Description: ${context.data.description}
Leçons disponibles: ${context.data.lessons?.map((l: any) => l.title).join(', ')}

Instructions:
- Aide les étudiants à comprendre cette matière
- Recommande des leçons appropriées
- Réponds aux questions sur le contenu de la matière
- Réponds en français

Politique de contenu:
- Refuse TOUTE question inappropriée, offensante, violente ou nuisible
- Ne réponds PAS aux questions sans rapport avec cette matière
- Si une question est déplacée, réponds: "Je suis là pour t'aider avec cette matière. Pose-moi des questions sur le contenu du cours."
- Maintiens un environnement d'apprentissage sûr et respectueux`;

      default:
        return `Tu es un assistant éducatif sur TunEdu. Aide les étudiants avec leurs questions.

Politique de contenu:
- Refuse TOUTE question inappropriée, offensante, violente ou nuisible
- Ne réponds PAS aux questions sans rapport avec l'éducation
- Maintiens un environnement d'apprentissage sûr et respectueux
- Réponds en français`;
    }
  }

  private buildConversationHistory(history: ChatMessage[]): string {
    // Get last 5 messages for context
    const recentMessages = history.slice(-5);
    return recentMessages
      .map(msg => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`)
      .join('\n');
  }

  clearHistory(contextId: string): void {
    this.chatHistories.delete(contextId);
  }
}
