import React, { useState, useEffect, memo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Marker } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from 'react-native-paper';

const BookMarker = ({ book, onPress }) => {
    const theme = useTheme();
    const [tracksViewChanges, setTracksViewChanges] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setTracksViewChanges(false);
        }, 100);

        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        if (!tracksViewChanges) {
            setTracksViewChanges(true);
            const timer = setTimeout(() => {
                setTracksViewChanges(false);
            }, 100);
            return () => clearTimeout(timer);
        }
    }, [book.id, theme.colors.primary]);

    return (
        <Marker
            coordinate={{
                latitude: book.location.latitude,
                longitude: book.location.longitude,
            }}
            onPress={() => onPress(book)}
            tracksViewChanges={tracksViewChanges}
            stopPropagation={true}
        >
            <View style={[styles.simpleMarker, { backgroundColor: theme.colors.primary }]}>
                <Ionicons name="book" size={15} color="white" />
            </View>
            <View style={[styles.markerArrow, { borderTopColor: theme.colors.primary }]} />
        </Marker>
    );
};

const styles = StyleSheet.create({
    simpleMarker: {
        width: 30,
        height: 30,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'white',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        zIndex: 2,
    },
    markerArrow: {
        width: 0,
        height: 0,
        backgroundColor: 'transparent',
        borderStyle: 'solid',
        borderLeftWidth: 6,
        borderRightWidth: 6,
        borderBottomWidth: 0,
        borderTopWidth: 8,
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
        alignSelf: 'center',
        marginTop: -2,
        zIndex: 1,
    },
});

export default memo(BookMarker);
