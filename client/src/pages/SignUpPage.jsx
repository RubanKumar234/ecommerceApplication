import AuthForm from '../components/AuthForm'
import AuthWrapper from '../wrappers/AuthWrapper'

export default function SignUpPage({ navigate }) {
  return <AuthWrapper><AuthForm mode="signup" navigate={navigate} /></AuthWrapper>
}
