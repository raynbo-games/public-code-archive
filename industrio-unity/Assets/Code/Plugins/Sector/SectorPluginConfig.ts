export const SectorPluginConfig = {
    Sectors: {
        Industria: {
            Areas: {
                Hub: {
                    MaxPlayers: 40,
                    CanJoinStayAfterLeave: true,
                },
                PlayerZones: {
                    MaxPlayers: 1,
                    CanJoinStayAfterLeave: false,
                }
            }
        }
    }
}

export type SectorPluginConfig = typeof SectorPluginConfig;