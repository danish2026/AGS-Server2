![Nest](assets/logo.png)

## Description

Starter kit project made with [Nest](https://github.com/nestjs/nest) that demonstrates CRUD user, JWT authentication, CRUD posts and e2e tests.

### Technologies implemented:

-   [sequelize-typescript](https://github.com/RobinBuschmann/sequelize-typescript) (ORM) + [PostgreSQL](https://www.postgresql.org/)
-   [JWT](https://jwt.io/)
-   [Jest](https://jestjs.io/)
-   [Swagger](https://swagger.io/)

## Prerequisites

-   [Node.js](https://nodejs.org/) (>= 10.8.0)
-   [npm](https://www.npmjs.com/) (>= 6.5.0)

## Installation

```bash
$ npm install
```

## Setting up the database for development and test

PostgreSQL database connection options are shown in the following table:

| Option   | Development | Test      |
| -------- | ----------- | --------- |
| Host     | localhost   | localhost |
| Port     | 5432        | 5432      |
| Username | postgres    | postgres  |
| Password | postgres    | postgres  |
| Database | nest        | nest_test |

## Running the app

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Test

```bash
# e2e tests
$ npm run test
```

## Other commands

```bash
# formatting code
$ npm run format

# run linter
$ npm run lint

# create database
$ npm run db:create

# run migrations
$ npm run db:migrate

# run seeders
$ npm run db:seed-dev

# reset database
$ npm run db:reset

# drop database
$ npm run db:drop

```

## Run production configuration

```
NODE_ENV=production \
DATABASE_HOST=db.host.com \
DATABASE_PORT=5432 \
DATABASE_USER=user \
DATABASE_PASSWORD=pass \
DATABASE_DATABASE=database \
JWT_PRIVATE_KEY=jwtPrivateKey \
ts-node -r tsconfig-paths/register src/main.ts
```

## Swagger API docs

This project uses the Nest swagger module for API documentation. [NestJS Swagger](https://github.com/nestjs/swagger) - [www.swagger.io](https://swagger.io/)  
Swagger docs will be available at localhost:3000/documentation



## Branch details
old version working branch = master
new version working branch = devnew_irs

old version changed branch master = master_2024
old version changed branch dev sub branchded from master_2024 = dev_2024



To run the application , insert the user in st_employee
ST_MS_LOGINDETAILS   give password rest and dates near date that is passed
VI_PERSONALDETAILS


## Leisure Request


<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:wbs="http://xml.amadeus.com/ws/2009/01/WBS_Session-2.0.xsd" xmlns:vls="http://xml.amadeus.com/VLSSLQ_06_1_1A">
   <soapenv:Header>
   </soapenv:Header>
   <soapenv:Body>
<Security_Authenticate xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
  <userIdentifier xmlns="http://xml.amadeus.com/VLSSLQ_06_1_1A">
    <originIdentification>
      <sourceOffice>NBOKQ0171</sourceOffice>
    </originIdentification>
    <originatorTypeCode>U</originatorTypeCode>
    <originator>WSKQSBE</originator>
  </userIdentifier>
  <dutyCode xmlns="http://xml.amadeus.com/VLSSLQ_06_1_1A">
    <dutyCodeDetails>
      <referenceQualifier>DUT</referenceQualifier>
      <referenceIdentifier>SU</referenceIdentifier>
    </dutyCodeDetails>
  </dutyCode>
  <systemDetails xmlns="http://xml.amadeus.com/VLSSLQ_06_1_1A">
    <organizationDetails>
      <organizationId>KQ</organizationId>
    </organizationDetails>
  </systemDetails>
  <passwordInfo xmlns="http://xml.amadeus.com/VLSSLQ_06_1_1A">
    <dataLength>14</dataLength>
    <dataType>E</dataType>
    <binaryData>MUFkdkBudGFnZTIwMjM</binaryData>
  </passwordInfo>
</Security_Authenticate>
   </soapenv:Body>
</soapenv:Envelope>






<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:wbs="http://xml.amadeus.com/ws/2009/01/WBS_Session-2.0.xsd" xmlns:sat="http://xml.amadeus.com/SATRQT_07_1_1A">
   <soapenv:Header>
      <wbs:Session>
         <wbs:SessionId>${#SessionId}</wbs:SessionId>
         <wbs:SequenceNumber>1</wbs:SequenceNumber>
         <wbs:SecurityToken>${#SecurityToken}</wbs:SecurityToken>
      </wbs:Session>
   </soapenv:Header>
   <soapenv:Body>
      <Air_MultiAvailability xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
         <messageActionDetails xmlns="http://xml.amadeus.com/SATRQT_07_1_1A">
            <functionDetails>
               <actionCode>44</actionCode>
            </functionDetails>
         </messageActionDetails>
         <requestSection xmlns="http://xml.amadeus.com/SATRQT_07_1_1A">
            <availabilityProductInfo>
               <availabilityDetails>
                  <departureDate>${#departureDate}</departureDate>
               </availabilityDetails>
               <departureLocationInfo>
                  <cityAirport>${#origin}</cityAirport>
               </departureLocationInfo>
               <arrivalLocationInfo>
                  <cityAirport>${#destination}</cityAirport>
               </arrivalLocationInfo>
            </availabilityProductInfo>
            <airlineOrFlightOption>
               <flightIdentification>
                  <airlineCode>KQ</airlineCode>
               </flightIdentification>
               <excludeAirlineIndicator>705</excludeAirlineIndicator>
            </airlineOrFlightOption>
            <availabilityOptions>
               <productTypeDetails>
                  <typeOfRequest>TN</typeOfRequest>
               </productTypeDetails>
               <optionInfo>
                  <type>BIA</type>
                  <arguments>1A</arguments>
               </optionInfo>
            </availabilityOptions>
         </requestSection>
      </Air_MultiAvailability>
   </soapenv:Body>
</soapenv:Envelope>






<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:wbs="http://xml.amadeus.com/ws/2009/01/WBS_Session-2.0.xsd" xmlns:far="http://xml.amadeus.com/FARQMQ_08_2_1A">
   <soapenv:Header>
      <wbs:Session>
         <wbs:SessionId>${#SessionId}</wbs:SessionId>
         <wbs:SequenceNumber>2</wbs:SequenceNumber>
         <wbs:SecurityToken>${#SecurityToken}</wbs:SecurityToken>
      </wbs:Session>
   </soapenv:Header>
   <soapenv:Body>
      <Fare_CalculateMileage xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
         <msgType>
    <messageFunctionDetails>
      <messageFunction>717</messageFunction>
    </messageFunctionDetails>
  </msgType>
  <tripDescription>
    <origDest/>
    <dateFlightMovement>
      <dateAndTimeDetails>
        <qualifier>B</qualifier>
        <date>${#departureDate}</date>
      </dateAndTimeDetails>
    </dateFlightMovement>
    <routing>
      <routingInfo>
        <routingDetails>
          <station>${#origin}</station>
          <otherStation>${#destination}</otherStation>
        </routingDetails>
      </routingInfo>
      <transportService>
        <companyIdentification>
          <marketingCompany>KQ</marketingCompany>
        </companyIdentification>
      </transportService>
    </routing>
  </tripDescription>
      </Fare_CalculateMileage>
   </soapenv:Body>
</soapenv:Envelope>




<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:wbs="http://xml.amadeus.com/ws/2009/01/WBS_Session-2.0.xsd" xmlns:pnr="http://xml.amadeus.com/PNRADD_11_3_1A">
   <soapenv:Header>
      <wbs:Session>
         <wbs:SessionId>${#SessionId}</wbs:SessionId>
         <wbs:SequenceNumber>3</wbs:SequenceNumber>
         <wbs:SecurityToken>${#SecurityToken}</wbs:SecurityToken>
      </wbs:Session>
   </soapenv:Header>
   <soapenv:Body>
      <PNR_AddMultiElements>
         <pnrActions>
            <optionCode>0</optionCode>
         </pnrActions>
         <travellerInfo>
            <elementManagementPassenger>
               <reference>
                  <qualifier>PR</qualifier>
                  <number>1</number>
               </reference>
               <segmentName>NM</segmentName>
            </elementManagementPassenger>
            <passengerData>
               <travellerInformation>
                  <traveller>
                     <surname>Gathoni</surname>
                     <quantity>1</quantity>
                  </traveller>
                  <passenger>
                     <firstName>Rachel Wangari MS</firstName>
                     <type>BKB</type>
                  </passenger>
               </travellerInformation>
            </passengerData>
         </travellerInfo>
         <originDestinationDetails>
            <originDestination>
               <origin>${#originnId}</origin>
               <destination>${#destination}</destination>
            </originDestination>
            <itineraryInfo>
               <elementManagementItinerary>
                  <reference>
                     <qualifier>SR</qualifier>
                     <number>1</number>
                  </reference>
                  <segmentName>AIR</segmentName>
               </elementManagementItinerary>
               <airAuxItinerary>
                  <travelProduct>
                     <product>
                        <depDate>${#FlightSelected_DepartureTime}</depDate>
                     </product>
                     <boardpointDetail>
                        <cityCode>${#FlightSelected_DepartureAirport}</cityCode>
                     </boardpointDetail>
                     <offpointDetail>
                        <cityCode>${#FlightSelected_ArrivalAirport}</cityCode>
                     </offpointDetail>
                     <company>
                        <identification>KQ</identification>
                     </company>
                     <productDetails>
                        <identification>${#FlightSelected_FlightNumber}</identification>
                        <classOfService>M</classOfService>
                     </productDetails>
                  </travelProduct>
                  <messageAction>
                     <business>
                        <function>1</function>
                     </business>
                  </messageAction>
                  <relatedProduct>
                     <quantity>1</quantity>
                     <status>NN</status>
                  </relatedProduct>
                  <selectionDetailsAir>
                     <selection>
                        <option>P10</option>
                     </selection>
                  </selectionDetailsAir>
               </airAuxItinerary>
            </itineraryInfo>
         </originDestinationDetails>
         <dataElementsMaster>
            <marker1/>
            <dataElementsIndiv>
               <elementManagementData>
                  <reference>
                     <qualifier>OT</qualifier>
                     <number>3</number>
                  </reference>
                  <segmentName>AP</segmentName>
               </elementManagementData>
               <freetextData>
                  <freetextDetail>
                     <subjectQualifier>3</subjectQualifier>
                     <type>6</type>
                  </freetextDetail>
                  <longFreetext>+254123456789</longFreetext>
               </freetextData>
            </dataElementsIndiv>
            <dataElementsIndiv>
               <elementManagementData>
                  <reference>
                     <qualifier>OT</qualifier>
                     <number>3</number>
                  </reference>
                  <segmentName>AP</segmentName>
               </elementManagementData>
               <freetextData>
                  <freetextDetail>
                     <subjectQualifier>3</subjectQualifier>
                     <type>P02</type>
                  </freetextDetail>
                  <longFreetext>tojis.sunny@gmail.com</longFreetext>
               </freetextData>
            </dataElementsIndiv>
            <dataElementsIndiv>
               <elementManagementData>
                  <reference>
                     <qualifier>OT</qualifier>
                     <number>4</number>
                  </reference>
                  <segmentName>RF</segmentName>
               </elementManagementData>
               <freetextData>
                  <freetextDetail>
                     <subjectQualifier>3</subjectQualifier>
                     <type>P22</type>
                  </freetextDetail>
                  <longFreetext>WBSTEST</longFreetext>
               </freetextData>
            </dataElementsIndiv>
            <dataElementsIndiv>
               <elementManagementData>
                  <reference>
                     <qualifier>OT</qualifier>
                     <number>5</number>
                  </reference>
                  <segmentName>TK</segmentName>
               </elementManagementData>
               <ticketElement>
                  <passengerType>PAX</passengerType>
                  <ticket>
                     <indicator>OK</indicator>
                  </ticket>
               </ticketElement>
            </dataElementsIndiv>
            <dataElementsIndiv>
               <elementManagementData>
                  <segmentName>OS</segmentName>
               </elementManagementData>
               <freetextData>
                  <freetextDetail>
                     <subjectQualifier>3</subjectQualifier>
                     <companyId>KQ</companyId>
                  </freetextDetail>
                  <longFreetext>Duty</longFreetext>
               </freetextData>
            </dataElementsIndiv>
            <dataElementsIndiv>
               <elementManagementData>
                  <segmentName>SK</segmentName>
               </elementManagementData>
               <serviceRequest>
                  <ssr>
                     <type>STFD</type>
                     <status>HK</status>
                     <quantity>1</quantity>
                     <companyId>KQ</companyId>
                     <freetext>OP-20/OC-D/RP-05/RC-J</freetext>
                  </ssr>
               </serviceRequest>
               <referenceForDataElement>
                  <reference>
                     <qualifier>SR</qualifier>
                     <number>1</number>
                  </reference>
                  <reference>
                     <qualifier>PR</qualifier>
                     <number>1</number>
                  </reference>
               </referenceForDataElement>
            </dataElementsIndiv>
            <dataElementsIndiv>
               <elementManagementData>
                  <reference>
                     <qualifier>OR</qualifier>
                     <number>1</number>
                  </reference>
                  <segmentName>SK</segmentName>
               </elementManagementData>
               <serviceRequest>
                  <ssr>
                     <type>STFS</type>
                     <companyId>KQ</companyId>
                     <freetext>SN-CDJJ219/DJ-01AUG22</freetext>
                  </ssr>
               </serviceRequest>
            </dataElementsIndiv>
            <dataElementsIndiv>
               <elementManagementData>
                  <segmentName>FE</segmentName>
               </elementManagementData>
               <fareElement>
                  <generalIndicator>E</generalIndicator>
                  <freetextLong>SNCDJJ219/ST359645/SEATS KQ M/C</freetextLong>
               </fareElement>
               <referenceForDataElement/>
            </dataElementsIndiv>
            <dataElementsIndiv>
               <elementManagementData>
                  <reference>
                     <qualifier>PT</qualifier>
                     <number>1</number>
                  </reference>
                  <segmentName>SSR</segmentName>
               </elementManagementData>
               <serviceRequest>
                  <ssr>
                     <type>DOCS</type>
                     <status>HK</status>
                     <quantity>1</quantity>
                     <companyId>KQ</companyId>
                     <freetext>P-KE-L4829117-KE-01NOV89-F-08NOV29-GATHONI-RACHEL</freetext>
                  </ssr>
               </serviceRequest>
            </dataElementsIndiv>
            <dataElementsIndiv>
               <elementManagementData>
                  <reference>
                     <qualifier>OR</qualifier>
                     <number>1</number>
                  </reference>
                  <segmentName>SSR</segmentName>
               </elementManagementData>
               <serviceRequest>
                  <ssr>
                     <type>ADTK</type>
                     <companyId>KQ</companyId>
                     <freetext>1A TO KQ BY 29-Nov-24/0000Z OTHERWISE WILL BE XXLD</freetext>
                  </ssr>
               </serviceRequest>
            </dataElementsIndiv>
         </dataElementsMaster>
      </PNR_AddMultiElements>
   </soapenv:Body>
</soapenv:Envelope>








<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:wbs="http://xml.amadeus.com/ws/2009/01/WBS_Session-2.0.xsd" xmlns:tpc="http://xml.amadeus.com/TPCBRQ_07_3_1A">
   <soapenv:Header xmlns:awss="http://xml.amadeus.com/ws/2009/01/WBS_Session-2.0.xsd">
      <awss:Session>
         <awss:SessionId>${#SessionId}</awss:SessionId>
         <awss:SequenceNumber>4</awss:SequenceNumber>
         <awss:SecurityToken>${#SecurityToken}</awss:SecurityToken>
      </awss:Session>
   </soapenv:Header>
   <soapenv:Body>
      <tpc:Fare_PricePNRWithBookingClass>
         <overrideInformation xmlns="http://xml.amadeus.com/TPCBRQ_07_3_1A">
            <attributeDetails>
               <attributeType>RW</attributeType>
               <attributeDescription>013403</attributeDescription>
            </attributeDetails>
         </overrideInformation>
         <dateOverride xmlns="http://xml.amadeus.com/TPCBRQ_07_3_1A">
            <businessSemantic>DAT</businessSemantic>
            <dateTime>
               <year>${#bookingYear}</year>
               <month>${#bookingMonth}</month>
               <day>${#bookingDay}</day>
            </dateTime>
         </dateOverride>
         <taxDetails xmlns="http://xml.amadeus.com/TPCBRQ_07_3_1A">
            <taxQualifier>7</taxQualifier>
            <taxIdentification>
               <taxIdentifier>EXM</taxIdentifier>
            </taxIdentification>
            <taxType>
               <isoCountry>YR</isoCountry>
            </taxType>
            <taxNature>VA</taxNature>
         </taxDetails>
         <taxDetails xmlns="http://xml.amadeus.com/TPCBRQ_07_3_1A">
            <taxQualifier>7</taxQualifier>
            <taxIdentification>
               <taxIdentifier>EXM</taxIdentifier>
            </taxIdentification>
            <taxType>
               <isoCountry>YQ</isoCountry>
            </taxType>
            <taxNature>AD</taxNature>
         </taxDetails>
         <pricingFareBase xmlns="http://xml.amadeus.com/TPCBRQ_07_3_1A">
            <fareBasisOptions>
               <fareBasisDetails>
                  <primaryCode>NWI</primaryCode>
                  <fareBasisCode>D90R1</fareBasisCode>
               </fareBasisDetails>
            </fareBasisOptions>
         </pricingFareBase>
      </tpc:Fare_PricePNRWithBookingClass>
   </soapenv:Body>
</soapenv:Envelope>






<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:wbs="http://xml.amadeus.com/ws/2009/01/WBS_Session-2.0.xsd" xmlns:taut="http://xml.amadeus.com/TAUTCQ_04_1_1A">
   <soapenv:Header>
      <wbs:Session>
         <wbs:SessionId>${#SessionId}</wbs:SessionId>
         <wbs:SequenceNumber>5</wbs:SequenceNumber>
         <wbs:SecurityToken>${#SecurityToken}</wbs:SecurityToken>
      </wbs:Session>
   </soapenv:Header>
   <soapenv:Body>
      <Ticket_CreateTSTFromPricing>
         <psaList>
            <itemReference>
               <referenceType>TST</referenceType>
               <uniqueReference>1</uniqueReference>
            </itemReference>
         </psaList>
      </Ticket_CreateTSTFromPricing>
   </soapenv:Body>
</soapenv:Envelope>








<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:wbs="http://xml.amadeus.com/ws/2009/01/WBS_Session-2.0.xsd" xmlns:tts="http://xml.amadeus.com/TTSTRQ_07_1_1A">
   <soapenv:Header>
      <wbs:Session>
         <wbs:SessionId>${#SessionId}</wbs:SessionId>
         <wbs:SequenceNumber>6</wbs:SequenceNumber>
         <wbs:SecurityToken>${#SecurityToken}</wbs:SecurityToken>
      </wbs:Session>
   </soapenv:Header>
   <soapenv:Body>
      <Ticket_DisplayTST>
         <displayMode>
            <attributeDetails>
               <attributeType>ALL</attributeType>
            </attributeDetails>
         </displayMode>
      </Ticket_DisplayTST>
   </soapenv:Body>
</soapenv:Envelope>





<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:wbs="http://xml.amadeus.com/ws/2009/01/WBS_Session-2.0.xsd" xmlns:tts="http://xml.amadeus.com/TTSTUQ_08_1_1A">
   <soapenv:Header>
      <wbs:Session>
         <wbs:SessionId>${#SessionId}</wbs:SessionId>
         <wbs:SequenceNumber>7</wbs:SequenceNumber>
         <wbs:SecurityToken>${#SecurityToken}</wbs:SecurityToken>
      </wbs:Session>
   </soapenv:Header>
   <soapenv:Body>
      <Ticket_UpdateTST>
         <fareReference>
            <referenceType>TST</referenceType>
            <iDDescription>
               <iDSequenceNumber>1</iDSequenceNumber>
            </iDDescription>
         </fareReference>
         <fareDataInformation>
            <fareDataMainInformation>
               <fareDataQualifier>F</fareDataQualifier>
            </fareDataMainInformation>
            <fareDataSupInformation>
               <fareDataQualifier>B</fareDataQualifier>
               <fareAmount>8.00</fareAmount>
               <fareCurrency>USD</fareCurrency>
            </fareDataSupInformation>
            <fareDataSupInformation>
               <fareDataQualifier>E</fareDataQualifier>
               <fareAmount>1045</fareAmount>
               <fareCurrency>KES</fareCurrency>
            </fareDataSupInformation>
            <fareDataSupInformation>
               <fareDataQualifier>712</fareDataQualifier>
               <fareAmount>1645</fareAmount>
               <fareCurrency>KES</fareCurrency>
            </fareDataSupInformation>
            <fareDataSupInformation>
               <fareDataQualifier>TFT</fareDataQualifier>
               <fareAmount>1645</fareAmount>
               <fareCurrency>KES</fareCurrency>
            </fareDataSupInformation>
         </fareDataInformation>
         <taxInformation>
            <taxDetails>
               <taxQualifier>7</taxQualifier>
               <taxIdentification>
                  <taxIdentifier>X</taxIdentifier>
               </taxIdentification>
               <taxType>
                  <isoCountry>YR</isoCountry>
               </taxType>
               <taxNature>VA</taxNature>
               <taxExempt>E</taxExempt>
            </taxDetails>
            <amountDetails>
               <fareDataMainInformation>
                  <fareDataQualifier>TAX</fareDataQualifier>
                  <fareAmount/>
                  <fareCurrency/>
               </fareDataMainInformation>
            </amountDetails>
         </taxInformation>
         <taxInformation>
            <taxDetails>
               <taxQualifier>7</taxQualifier>
               <taxIdentification>
                  <taxIdentifier>X</taxIdentifier>
               </taxIdentification>
               <taxType>
                  <isoCountry>KE</isoCountry>
               </taxType>
               <taxNature>LO</taxNature>
            </taxDetails>
            <amountDetails>
               <fareDataMainInformation>
                  <fareDataQualifier>TAX</fareDataQualifier>
                  <fareAmount>600</fareAmount>
                  <fareCurrency>KES</fareCurrency>
               </fareDataMainInformation>
            </amountDetails>
         </taxInformation>
         <originDestination>
            <cityCode>MBA</cityCode>
            <cityCode>NBO</cityCode>
         </originDestination>
         <segmentInformation>
            <connexInformation>
               <connecDetails>
                  <connexType>O</connexType>
               </connecDetails>
            </connexInformation>
            <fareQualifier>
               <fareBasisDetails>
                  <primaryCode>NWI</primaryCode>
                  <fareBasisCode>D90R1</fareBasisCode>
                  <discTktDesignator>ADT</discTktDesignator>
               </fareBasisDetails>
            </fareQualifier>
            <validityInformation>
               <businessSemantic>B</businessSemantic>
               <dateTime>
                  <year>2024</year>
                  <month>1</month>
                  <day>1</day>
               </dateTime>
            </validityInformation>
            <validityInformation>
               <businessSemantic>A</businessSemantic>
               <dateTime>
                  <year>2024</year>
                  <month>12</month>
                  <day>31</day>
               </dateTime>
            </validityInformation>
            <bagAllowanceInformation>
               <bagAllowanceDetails>
                  <baggageQuantity>1</baggageQuantity>
                  <baggageType>N</baggageType>
               </bagAllowanceDetails>
            </bagAllowanceInformation>
            <sequenceInformation>
               <sequenceSection>
                  <sequenceNumber>1</sequenceNumber>
               </sequenceSection>
            </sequenceInformation>
         </segmentInformation>
         <otherPricingInfo>
            <attributeDetails>
               <attributeType>FCA</attributeType>
               <attributeDescription>MBA KQ NBO7.50USD7.50END</attributeDescription>
            </attributeDetails>
         </otherPricingInfo>
      </Ticket_UpdateTST>
   </soapenv:Body>
</soapenv:Envelope>



<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:wbs="http://xml.amadeus.com/ws/2009/01/WBS_Session-2.0.xsd" xmlns:tfop="http://xml.amadeus.com/TFOPCQ_10_3_1A">
   <soapenv:Header>
      <wbs:Session>
         <wbs:SessionId>${#SessionId}</wbs:SessionId>
         <wbs:SequenceNumber>9</wbs:SequenceNumber>
         <wbs:SecurityToken>${#SecurityToken}</wbs:SecurityToken>
      </wbs:Session>
   </soapenv:Header>
   <soapenv:Body>
      <FOP_CreateFormOfPayment>
         <fopGroup>
            <fopReference/>
            <mopDescription>
               <fopSequenceNumber>
                  <sequenceDetails>
                     <number>1</number>
                  </sequenceDetails>
               </fopSequenceNumber>
               <mopDetails>
                  <fopPNRDetails>
                     <fopDetails>
                        <fopCode>CC</fopCode>
                     </fopDetails>
                  </fopPNRDetails>
               </mopDetails>
               <paymentModule>
                  <groupUsage>
                     <attributeDetails>
                        <attributeType>FP</attributeType>
                     </attributeDetails>
                  </groupUsage>
                  <mopInformation>
                     <fopInformation>
                        <formOfPayment>
                           <type>CC</type>
                        </formOfPayment>
                     </fopInformation>
                     <dummy/>
                     <creditCardData>
                        <creditCardDetails>
                           <ccInfo>
                              <vendorCode>VI</vendorCode>
                              <cardNumber>4000000000000010</cardNumber>
                              <securityId>123</securityId>
                              <expiryDate>0227</expiryDate>
                           </ccInfo>
                        </creditCardDetails>
                     </creditCardData>
                  </mopInformation>
                  <dummy/>
               </paymentModule>
            </mopDescription>
         </fopGroup>
      </FOP_CreateFormOfPayment>
   </soapenv:Body>
</soapenv:Envelope>





<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:wbs="http://xml.amadeus.com/ws/2009/01/WBS_Session-2.0.xsd" xmlns:pnr="http://xml.amadeus.com/PNRADD_11_3_1A">
   <soapenv:Header>
      <wbs:Session>
         <wbs:SessionId>${#SessionId}</wbs:SessionId>
         <wbs:SequenceNumber>10</wbs:SequenceNumber>
         <wbs:SecurityToken>${#SecurityToken}</wbs:SecurityToken>
      </wbs:Session>
   </soapenv:Header>
   <soapenv:Body>
      <PNR_AddMultiElements>
         <pnrActions>
            <optionCode>11</optionCode>
         </pnrActions>
         <dataElementsMaster>
            <marker1/>
            <dataElementsIndiv>
               <elementManagementData>
                  <segmentName>RF</segmentName>
               </elementManagementData>
               <freetextData>
                  <freetextDetail>
                     <subjectQualifier>3</subjectQualifier>
                     <type>P22</type>
                  </freetextDetail>
                  <longFreetext>Update</longFreetext>
               </freetextData>
            </dataElementsIndiv>
         </dataElementsMaster>
      </PNR_AddMultiElements>
   </soapenv:Body>
</soapenv:Envelope>





<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:wbs="http://xml.amadeus.com/ws/2009/01/WBS_Session-2.0.xsd" xmlns:pnr="http://xml.amadeus.com/PNRADD_11_3_1A">
   <soapenv:Header>
      <wbs:Session>
         <wbs:SessionId>${#SessionId}</wbs:SessionId>
         <wbs:SequenceNumber>11</wbs:SequenceNumber>
         <wbs:SecurityToken>${#SecurityToken}</wbs:SecurityToken>
      </wbs:Session>
   </soapenv:Header>
   <soapenv:Body>
      <PNR_AddMultiElements>
         <pnrActions>
            <optionCode>21</optionCode>
         </pnrActions>
      </PNR_AddMultiElements>
   </soapenv:Body>
</soapenv:Envelope>



<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:wbs="http://xml.amadeus.com/ws/2009/01/WBS_Session-2.0.xsd" xmlns:ttk="http://xml.amadeus.com/TTKTIQ_09_1_1A">
   <soapenv:Header>
      <wbs:Session>
         <wbs:SessionId>${#SessionId}</wbs:SessionId>
         <wbs:SequenceNumber>12</wbs:SequenceNumber>
         <wbs:SecurityToken>${#SecurityToken}</wbs:SecurityToken>
      </wbs:Session>
   </soapenv:Header>
   <soapenv:Body>
      <DocIssuance_IssueTicket>
         <optionGroup>
            <switches>
               <statusDetails>
                  <indicator>ITR</indicator>
               </statusDetails>
            </switches>
            <subCompoundOptions>
               <criteriaDetails>
                  <attributeType>EMPRA</attributeType>
               </criteriaDetails>
            </subCompoundOptions>
         </optionGroup>
      </DocIssuance_IssueTicket>
   </soapenv:Body>
</soapenv:Envelope>



<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:wbs="http://xml.amadeus.com/ws/2009/01/WBS_Session-2.0.xsd" xmlns:pnr="http://xml.amadeus.com/PNRRET_11_3_1A">
   <soapenv:Header>
      <wbs:Session>
         <wbs:SessionId>${#SessionId}</wbs:SessionId>
         <wbs:SequenceNumber>13</wbs:SequenceNumber>
         <wbs:SecurityToken>${#SecurityToken}</wbs:SecurityToken>
      </wbs:Session>
   </soapenv:Header>
   <soapenv:Body>
      <PNR_Retrieve xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
         <retrievalFacts xmlns="http://xml.amadeus.com/PNRRET_11_3_1A">
            <retrieve>
               <type>2</type>
            </retrieve>
            <reservationOrProfileIdentifier>
               <reservation>
                  <controlNumber>${#pnr}</controlNumber>
               </reservation>
            </reservationOrProfileIdentifier>
         </retrievalFacts>
      </PNR_Retrieve>
   </soapenv:Body>
</soapenv:Envelope>






<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:wbs="http://xml.amadeus.com/ws/2009/01/WBS_Session-2.0.xsd" xmlns:vls="http://xml.amadeus.com/VLSSOQ_04_1_1A">
   <soapenv:Header>
      <wbs:Session>
         <wbs:SessionId>${#SessionId}</wbs:SessionId>
         <wbs:SequenceNumber>14</wbs:SequenceNumber>
         <wbs:SecurityToken>${#SecurityToken}</wbs:SecurityToken>
      </wbs:Session>
   </soapenv:Header>
   <soapenv:Body>
      <Security_SignOut/>
   </soapenv:Body>
</soapenv:Envelope>

# ags-server
