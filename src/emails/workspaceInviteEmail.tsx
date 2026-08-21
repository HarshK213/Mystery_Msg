import {
  Html,
  Head,
  Preview,
  Heading,
  Row,
  Section,
  Text,
  Button,
} from "@react-email/components";

interface WorkspaceInviteEmailProps {
  inviterName: string;
  workspaceName: string;
  inviteUrl: string;
}

export default function WorkspaceInviteEmail({
  inviterName,
  workspaceName,
  inviteUrl,
}: WorkspaceInviteEmailProps) {
  return (
    <Html lang="en" dir="ltr">
      <Head>
        <title>Workspace Invitation</title>
      </Head>
      <Preview>
        {inviterName} has invited you to join {workspaceName}
      </Preview>
      <Section>
        <Row>
          <Heading as="h2">You&apos;ve been invited!</Heading>
        </Row>
        <Row>
          <Text>
            {inviterName} has invited you to join the workspace{" "}
            <strong>{workspaceName}</strong> — a space where team members can
            share anonymous feedback.
          </Text>
        </Row>
        <Row>
          <Button href={inviteUrl}>Join Workspace</Button>
        </Row>
        <Row>
          <Text>
            Or copy this link into your browser: {inviteUrl}
          </Text>
        </Row>
        <Row>
          <Text>
            If you were not expecting this invitation, you can safely ignore
            this email.
          </Text>
        </Row>
      </Section>
    </Html>
  );
}
