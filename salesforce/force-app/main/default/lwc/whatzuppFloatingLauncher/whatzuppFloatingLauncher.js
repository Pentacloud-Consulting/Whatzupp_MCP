import { LightningElement, api } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';
import WHATZUPP_LOGO from '@salesforce/resourceUrl/WhatZuppLogo';

export default class WhatzuppFloatingLauncher extends NavigationMixin(LightningElement) {
    logoUrl = WHATZUPP_LOGO;
    @api launchMode; // Kept for backwards compatibility with existing Lightning Pages

    handleLaunch() {
        this[NavigationMixin.Navigate]({
            type: 'standard__navItemPage',
            attributes: {
                apiName: 'WhatZupp_CRM'
            }
        });
    }
}
