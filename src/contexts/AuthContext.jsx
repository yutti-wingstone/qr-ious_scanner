import React, { createContext, useContext, useState, useEffect } from 'react'
import { 
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged
} from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '../services/firebase'

const AuthContext = createContext({})

export const useAuth = () => {
  return useContext(AuthContext)
}

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null)
  const [userRole, setUserRole] = useState(null)
  const [loading, setLoading] = useState(true)

  // Email/Passwordでログイン
  const login = async (email, password) => {
    const result = await signInWithEmailAndPassword(auth, email, password)
    await checkUserRole(result.user.uid)
    return result
  }

  // Googleでログイン
  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider()
    const result = await signInWithPopup(auth, provider)
    await checkUserRole(result.user.uid)
    return result
  }

  // ログアウト
  const logout = async () => {
    await signOut(auth)
    setUserRole(null)
  }

  // ユーザーのroleを確認
  const checkUserRole = async (uid) => {
    try {
      const userDoc = await getDoc(doc(db, 'users', uid))
      if (userDoc.exists()) {
        const userData = userDoc.data()
        setUserRole(userData.role?.level || 'user')
        return userData.role?.level
      }
      setUserRole('user')
      return 'user'
    } catch (error) {
      console.error('Error checking user role:', error)
      setUserRole('user')
      return 'user'
    }
  }

  // 管理者権限があるかチェック
  const isAdmin = () => {
    return userRole === 'super_admin' || userRole === 'admin'
  }

  // super_admin権限があるかチェック
  const isSuperAdmin = () => {
    return userRole === 'super_admin'
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user)
      if (user) {
        await checkUserRole(user.uid)
      } else {
        setUserRole(null)
      }
      setLoading(false)
    })

    return unsubscribe
  }, [])

  const value = {
    currentUser,
    userRole,
    login,
    loginWithGoogle,
    logout,
    isAdmin,
    isSuperAdmin,
    loading
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}