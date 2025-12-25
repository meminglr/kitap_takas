import React from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Text, Button, Surface, useTheme, Avatar } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../../features/auth/authThunks';

const ProfileScreen = () => {
    const theme = useTheme();
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);

    const handleLogout = () => {
        Alert.alert(
            "Çıkış Yap",
            "Hesabınızdan çıkış yapmak istediğinize emin misiniz?",
            [
                { text: "Vazgeç", style: "cancel" },
                {
                    text: "Çıkış Yap",
                    style: "destructive",
                    onPress: () => {
                        dispatch(logoutUser());
                    }
                }
            ]
        );
    };

    return (
        <View style={styles.container}>
            <Surface style={styles.header} elevation={4}>
                <View style={styles.avatarContainer}>
                    <Avatar.Text
                        size={80}
                        label={user?.displayName?.substring(0, 2).toUpperCase() || "KV"}
                        style={{ backgroundColor: theme.colors.primary }}
                    />
                </View>
                <Text style={styles.name}>{user?.displayName || "Kullanıcı"}</Text>
                <Text style={styles.email}>{user?.email}</Text>
            </Surface>

            <View style={styles.content}>
                <Button
                    mode="contained"
                    onPress={handleLogout}
                    style={styles.logoutButton}
                    icon="logout"
                    buttonColor="#FF5252"
                >
                    Çıkış Yap
                </Button>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F5F5',
    },
    header: {
        backgroundColor: 'white',
        paddingVertical: 30,
        alignItems: 'center',
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    avatarContainer: {
        marginBottom: 15,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    name: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#2D3436',
    },
    email: {
        fontSize: 16,
        color: '#636e72',
        marginTop: 5,
    },
    content: {
        flex: 1,
        padding: 20,
        justifyContent: 'center',
    },
    logoutButton: {
        borderRadius: 8,
        paddingVertical: 6,
    }
});

export default ProfileScreen;
