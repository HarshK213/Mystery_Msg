# 🕵️ Mystery Msg

> **Anonymous feedback for better teams.**

Mystery Msg is an anonymous feedback platform designed to help teams collect honest, constructive feedback without putting the sender's identity in the spotlight.

It combines a modern **Next.js** interface with **MongoDB**, **NextAuth**, and **Gemini AI** to provide a simple and private feedback experience with AI-powered summarization.

## ✨ Features

- 🕵️ **Anonymous Feedback** — Send honest feedback without revealing your identity.
- 👥 **Team Feedback** — Built specifically for collecting feedback within teams.
- 🤖 **AI-Powered Summarization** — Use Gemini AI to summarize feedback and surface key points.
- 🔐 **Authentication** — Secure authentication and user management with NextAuth.
- 🗄️ **MongoDB Database** — Persistent storage for users and feedback.
- 🎨 **Modern UI** — Responsive interface built with Tailwind CSS.
- ⚡ **Next.js App Router** — Fast, scalable full-stack architecture.
- 📱 **Responsive Design** — Works across desktop, tablet, and mobile devices.

## 🛠️ Tech Stack

| Technology       | Purpose                           |
| ---------------- | --------------------------------- |
| **Next.js 16**   | Full-stack React framework        |
| **TypeScript**   | Type-safe development             |
| **MongoDB**      | Database                          |
| **NextAuth.js**  | Authentication                    |
| **Gemini AI**    | AI-powered feedback summarization |
| **Tailwind CSS** | Styling and responsive UI         |
| **ESLint**       | Code quality and linting          |

## 🚀 Live Demo

Try the application here:

**[Mystery Msg](https://mysterymsg.harshk.online/)**

## 📸 How It Works

### 1. Sign in

Create an account or sign in securely to access the platform.

### 2. Share your feedback link

Generate/share your feedback experience with your team.

### 3. Receive anonymous feedback

Team members can submit feedback without exposing their identity.

### 4. Understand the feedback

Use the AI-powered summarization capabilities to quickly identify the important themes and insights from received feedback.

## 📦 Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js 18+
- npm
- MongoDB database
- Gemini API credentials

### 1. Clone the repository

```bash
git clone https://github.com/HarshK213/Mystery_Msg.git
cd Mystery_Msg
```

### 2. Switch to the development branch

```bash
git checkout teamFeedback
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file in the root directory:

```env
MONGODB_URI=your_mongodb_connection_string

NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000

GEMINI_API_KEY=your_gemini_api_key
```

> **Note:** Use the environment variable names expected by the application's source code if they differ from the example above. Never commit `.env.local` or API keys to GitHub.

### 5. Start the development server

```bash
npm run dev
```

Open **http://localhost:3000** in your browser.

## 📁 Project Structure

```text
Mystery_Msg/
├── public/              # Static assets
├── src/                 # Application source code
├── .gitignore
├── components.json
├── eslint.config.mjs
├── next.config.ts
├── package-lock.json
├── package.json
├── postcss.config.mjs
├── tsconfig.json
└── README.md
```

## 🔐 Privacy & Security

Privacy is a core part of Mystery Msg.

The platform is designed around anonymous feedback, allowing team members to communicate their thoughts without directly attaching their identity to individual feedback.

When deploying your own instance:

- Keep database credentials private.
- Never commit API keys or secrets.
- Configure authentication secrets securely.
- Use environment variables for sensitive configuration.
- Restrict access to production databases.
- Review the application's authentication and authorization logic before production use.

## 🧑‍💻 Development

Run the development server:

```bash
npm run dev
```

Run linting:

```bash
npm run lint
```

Create a production build:

```bash
npm run build
```

Start the production server:

```bash
npm start
```

## 🤝 Contributing

Contributions, improvements, and bug reports are welcome.

1. Fork the repository.
2. Create a feature branch:

```bash
git checkout -b feature/your-feature
```

3. Make your changes.
4. Run the project and verify your changes.
5. Run linting/tests where applicable.
6. Commit your changes:

```bash
git commit -m "feat: add your feature"
```

7. Push your branch:

```bash
git push origin feature/your-feature
```

8. Open a Pull Request.

## 🗺️ Roadmap

Potential future improvements:

- [ ] Team management and invitations
- [ ] Advanced feedback analytics
- [ ] Sentiment analysis
- [ ] Feedback categories and tagging
- [ ] Improved AI-generated insights
- [ ] Notifications for new feedback
- [ ] Export feedback and reports
- [ ] Enhanced moderation and abuse prevention
- [ ] Automated team feedback summaries

## 📄 License

This project is currently maintained as an open-source GitHub repository. Check the repository for the applicable license information.

## 👨‍💻 Author

**Harsh K**

GitHub: [@HarshK213](https://github.com/HarshK213)

## ⭐ Support

If you find **Mystery Msg** useful, consider giving the repository a ⭐ on GitHub.

---

**Mystery Msg** — _Create a culture where honest feedback is easier to give._
