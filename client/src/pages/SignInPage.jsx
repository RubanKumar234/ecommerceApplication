import AuthForm from '../components/AuthForm'
import AuthWrapper from '../wrappers/AuthWrapper'

export default function SignInPage({ navigate }) {
  return <AuthWrapper><AuthForm mode="signin" navigate={navigate} /></AuthWrapper>
}
