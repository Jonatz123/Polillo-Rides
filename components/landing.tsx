import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

interface LandingProps {
  onLogin: () => void;
}

interface AuthFormProps {
  view: 'login' | 'signup';
  setView: (view: 'landing' | 'login' | 'signup') => void;
  onLogin: () => void;
}

const AuthForm: React.FC<AuthFormProps> = ({ view, setView, onLogin }) => {
  const isLogin = view === 'login';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSubmit = () => {
    // In a real app, you'd handle form validation and API calls here
    onLogin();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.authFormContainer}
    >
      <ScrollView
        contentContainerStyle={styles.authFormScroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.authForm}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setView('landing')}
          >
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>

          <Text style={styles.authTitle}>
            {isLogin ? 'Welcome Back!' : 'Create Your Account'}
          </Text>

          {!isLogin && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your name"
                placeholderTextColor="#999"
                value={name}
                onChangeText={setName}
              />
            </View>
          )}

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor="#999"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your password"
              placeholderTextColor="#999"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          {!isLogin && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Confirm Password</Text>
              <TextInput
                style={styles.input}
                placeholder="Confirm your password"
                placeholderTextColor="#999"
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
            </View>
          )}

          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            activeOpacity={0.7}
          >
            <Text style={styles.submitButtonText}>
              {isLogin ? 'Mag-Log-in' : 'Gumawa ng Account'}
            </Text>
          </TouchableOpacity>

          <View style={styles.authFooter}>
            <Text style={styles.authFooterText}>
              {isLogin ? "Wala ka pang account? " : "May account ka na? "}
            </Text>
            <TouchableOpacity onPress={() => setView(isLogin ? 'signup' : 'login')}>
              <Text style={styles.authFooterLink}>
                {isLogin ? 'Gumawa' : 'Mag-log-in'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const Landing: React.FC<LandingProps> = ({ onLogin }) => {
  const [view, setView] = useState<'landing' | 'login' | 'signup'>('landing');

  return (
    <View style={styles.container}>
      {/* Background shapes for decoration */}
      <View style={[styles.backgroundShape, styles.backgroundShape1]} />
      <View style={[styles.backgroundShape, styles.backgroundShape2]} />

      {view === 'landing' ? (
        <View style={styles.landingContent}>
          <Text style={styles.logo}>🚗</Text>

          <Text style={styles.title}>Welcome to Polillo Rides App!</Text>

          <View style={styles.buttonsContainer}>
            <TouchableOpacity
              style={styles.getStartedButton}
              onPress={onLogin}
              activeOpacity={0.8}
            >
              <Text style={styles.getStartedButtonText}>Get Started</Text>
            </TouchableOpacity>

            <View style={styles.authLinks}>
              <TouchableOpacity onPress={() => setView('login')}>
                <Text style={styles.authLink}>Mag-Log-in</Text>
              </TouchableOpacity>
              <Text style={styles.separator}>|</Text>
              <TouchableOpacity onPress={() => setView('signup')}>
                <Text style={styles.authLink}>Gumawa ng Account</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      ) : (
        <AuthForm view={view} setView={setView} onLogin={onLogin} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#89B6E0',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  backgroundShape: {
    position: 'absolute',
    borderRadius: 9999,
    opacity: 0.5,
  },
  backgroundShape1: {
    top: -100,
    left: -100,
    width: 300,
    height: 300,
    backgroundColor: 'rgba(173, 216, 230, 0.3)',
  },
  backgroundShape2: {
    bottom: -100,
    right: -100,
    width: 300,
    height: 300,
    backgroundColor: 'rgba(173, 216, 230, 0.4)',
  },
  landingContent: {
    alignItems: 'center',
    width: '100%',
    zIndex: 10,
  },
  logo: {
    fontSize: 80,
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1e293b',
    textAlign: 'center',
    marginBottom: 48,
  },
  buttonsContainer: {
    width: '100%',
    alignItems: 'center',
    maxWidth: 300,
  },
  getStartedButton: {
    backgroundColor: '#1e3a8a',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  getStartedButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  authLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  authLink: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
  separator: {
    color: '#6b7280',
    marginHorizontal: 8,
  },
  // Auth Form Styles
  authFormContainer: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  authFormScroll: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  authForm: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  closeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    padding: 8,
    zIndex: 1,
  },
  closeButtonText: {
    fontSize: 24,
    color: '#6b7280',
    fontWeight: '600',
  },
  authTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
    textAlign: 'center',
    marginBottom: 24,
    marginTop: 8,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 6,
  },
  input: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#1f2937',
  },
  submitButton: {
    backgroundColor: '#1e3a8a',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  authFooter: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
    flexWrap: 'wrap',
  },
  authFooterText: {
    color: '#6b7280',
    fontSize: 14,
  },
  authFooterLink: {
    color: '#1e40af',
    fontSize: 14,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});

export default Landing;