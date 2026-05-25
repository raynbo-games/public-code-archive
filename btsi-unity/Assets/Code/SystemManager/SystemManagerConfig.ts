export const SystemManagerConfig = {
    /**Ping check config */
    Ping: {
        /**Number of minutes between each check */
        Frequency: 5,
        /**Duration in minutes each check lasts */
        Duration: 1,
        /**Number of samples in each check */
        Samples: 20,
    }
}

export type SystemManagerConfig = typeof SystemManagerConfig;